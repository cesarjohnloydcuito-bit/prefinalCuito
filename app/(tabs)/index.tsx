import { Image } from "expo-image";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { HelloWave } from "@/components/hello-wave";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Link } from "expo-router";

const DEFAULT_ROWS = 12;
const DEFAULT_COLS = 12;
const DEFAULT_BOMBS = 5;
const MAX_PERCENTAGE_BOMBS = 0.4;

type Cell = {
  bomb: boolean;
  count: number;
};

function createBoard(rows: number, cols: number, bombs: number): Cell[][] {
  const total = rows * cols;
  const actualBombs = Math.min(
    Math.max(bombs, 1),
    Math.max(1, Math.floor(total * MAX_PERCENTAGE_BOMBS)),
  );
  const bombPositions = new Set<number>();

  while (bombPositions.size < actualBombs) {
    const position = Math.floor(Math.random() * total);
    bombPositions.add(position);
  }

  const board: Cell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ bomb: false, count: 0 })),
  );

  bombPositions.forEach((position) => {
    const row = Math.floor(position / cols);
    const col = position % cols;
    board[row][col].bomb = true;
  });

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (board[row][col].bomb) {
        continue;
      }

      let count = 0;
      for (let y = row - 1; y <= row + 1; y += 1) {
        for (let x = col - 1; x <= col + 1; x += 1) {
          if (
            y < 0 ||
            y >= rows ||
            x < 0 ||
            x >= cols ||
            (y === row && x === col)
          ) {
            continue;
          }
          if (board[y][x].bomb) {
            count += 1;
          }
        }
      }

      board[row][col].count = count;
    }
  }

  return board;
}

function normalizeNumber(value: string, fallback: number) {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function HomeScreen() {
  const [rowsInput, setRowsInput] = useState(String(DEFAULT_ROWS));
  const [colsInput, setColsInput] = useState(String(DEFAULT_COLS));
  const [bombsInput, setBombsInput] = useState(String(DEFAULT_BOMBS));
  const [seed, setSeed] = useState(0);

  const rows = normalizeNumber(rowsInput, DEFAULT_ROWS);
  const cols = normalizeNumber(colsInput, DEFAULT_COLS);
  const bombs = normalizeNumber(bombsInput, DEFAULT_BOMBS);

  const board = useMemo(
    () => createBoard(rows, cols, bombs),
    [rows, cols, bombs, seed],
  );

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.reactLogo}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Minesweeper</ThemedText>
        <HelloWave />
      </ThemedView>

      <ThemedView style={styles.panel}>
        <ThemedText type="subtitle">Generate a board</ThemedText>
        <ThemedText>
          Enter grid dimensions and bomb count to create a new game board.
        </ThemedText>

        <View style={styles.inputRow}>
          <View style={styles.inputGroup}>
            <ThemedText>Rows</ThemedText>
            <TextInput
              value={rowsInput}
              onChangeText={setRowsInput}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={styles.inputGroup}>
            <ThemedText>Columns</ThemedText>
            <TextInput
              value={colsInput}
              onChangeText={setColsInput}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={styles.inputGroup}>
            <ThemedText>Bombs</ThemedText>
            <TextInput
              value={bombsInput}
              onChangeText={setBombsInput}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        </View>

        <Pressable
          style={styles.button}
          onPress={() => setSeed((previous) => previous + 1)}
        >
          <ThemedText type="defaultSemiBold" style={styles.buttonText}>
            REGENERATE
          </ThemedText>
        </Pressable>
      </ThemedView>

      <ThemedView style={styles.boardContainer}>
        <ScrollView horizontal contentContainerStyle={styles.boardScroll}>
          <View style={[styles.board, { width: cols * 36 }]}>
            {board.map((row, rowIndex) => (
              <View key={`row-${rowIndex}`} style={styles.boardRow}>
                {row.map((cell, colIndex) => (
                  <View
                    key={`cell-${rowIndex}-${colIndex}`}
                    style={styles.cell}
                  >
                    <ThemedText style={styles.cellText}>
                      {cell.bomb
                        ? "💣"
                        : cell.count > 0
                          ? String(cell.count)
                          : ""}
                    </ThemedText>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <Link href="/modal">
          <Link.Trigger>
            <ThemedText type="subtitle">Explore app tabs</ThemedText>
          </Link.Trigger>
        </Link>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
  panel: {
    gap: 12,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#E7F4FB",
  },
  inputRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  inputGroup: {
    flex: 1,
    minWidth: 86,
  },
  input: {
    height: 44,
    marginTop: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#A1CEDC",
    backgroundColor: "#fff",
    color: "#11181C",
  },
  button: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#0a7ea4",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  boardContainer: {
    paddingVertical: 8,
    marginBottom: 16,
  },
  boardScroll: {
    paddingBottom: 16,
  },
  board: {
    gap: 4,
    alignSelf: "flex-start",
  },
  boardRow: {
    flexDirection: "row",
    gap: 4,
  },
  cell: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#9BB8C9",
    backgroundColor: "#f6fcff",
    alignItems: "center",
    justifyContent: "center",
  },
  cellText: {
    fontSize: 14,
    fontWeight: "700",
  },
});


