import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  Todo,
  addTodo,
  deleteTodo,
  getTodos,
  initDB,
  updateTodo,
} from "../services/todoService";

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [filter, setFilter] = useState<"all" | "done" | "undone">("all");

  useEffect(() => {
    (async () => {
      await initDB();
      await reload();
    })();
  }, []);

  useEffect(() => {
    reload(); // realtime reload when filter changes
  }, [filter]);

  async function reload() {
    const data = await getTodos(filter);
    setTodos(data);
  }

  async function handleAddOrUpdate() {
    if (!text.trim()) return;

    if (editingId) {
      await updateTodo(editingId, { text: text.trim() });
      setEditingId(null);
    } else {
      await addTodo(text.trim());
    }

    setText("");
    await reload();
  }

  async function handleToggle(item: Todo) {
    await updateTodo(item.id!, {
      done: item.done ? 0 : 1,
    });
    await reload();
  }

  function startEdit(item: Todo) {
    setEditingId(item.id ?? null);
    setText(item.text);
  }

  function confirmDelete(item: Todo) {
    Alert.alert("Hapus Todo", "Yakin ingin menghapus?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          await deleteTodo(item.id!);
          await reload();
        },
      },
    ]);
  }

  function renderItem({ item }: { item: Todo }) {
    return (
      <View style={styles.itemRow}>
        <TouchableOpacity
          onPress={() => handleToggle(item)}
          style={{ flex: 1 }}
        >
          <Text style={[styles.itemText, item.done ? styles.doneText : null]}>
            {item.text}
          </Text>

          {/* tampilkan timestamp selesai */}
          {item.done === 1 && item.finished_at && (
            <Text style={styles.timestamp}>Selesai: {item.finished_at}</Text>
          )}
        </TouchableOpacity>

        <Button title="Edit" onPress={() => startEdit(item)} />
        <View style={{ width: 8 }} />
        <Button
          color="#d9534f"
          title="Del"
          onPress={() => confirmDelete(item)}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todo (SQLite)</Text>

      {/* FILTER */}
      <View style={styles.filterRow}>
        <Button
          title="Semua"
          onPress={() => setFilter("all")}
          color={filter === "all" ? "blue" : undefined}
        />
        <Button
          title="Selesai"
          onPress={() => setFilter("done")}
          color={filter === "done" ? "blue" : undefined}
        />
        <Button
          title="Belum"
          onPress={() => setFilter("undone")}
          color={filter === "undone" ? "blue" : undefined}
        />
      </View>

      <View style={styles.inputRow}>
        <TextInput
          placeholder="Tulis todo..."
          value={text}
          onChangeText={setText}
          style={styles.input}
        />
        <Button
          title={editingId ? "Simpan" : "Tambah"}
          onPress={handleAddOrUpdate}
        />
      </View>

      <FlatList
        data={todos}
        keyExtractor={(i) => String(i.id)}
        renderItem={renderItem}
        ListEmptyComponent={() => (
          <Text style={{ textAlign: "center" }}>Tidak ada data.</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 12 },
  inputRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 8,
    marginRight: 8,
    borderRadius: 6,
  },
  itemRow: { paddingVertical: 10, borderBottomWidth: 1, borderColor: "#eee" },
  itemText: { fontSize: 16 },
  doneText: { textDecorationLine: "line-through", color: "#999" },
  timestamp: {
    fontSize: 12,
    color: "#666",
    marginTop: 3,
  },
});
