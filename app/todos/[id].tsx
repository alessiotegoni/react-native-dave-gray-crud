import { Colors } from "@/constants/theme";
import { Todo } from "@/data/todos";
import { Inter_500Medium, useFonts } from "@expo-google-fonts/inter";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  useColorScheme,
  TextInput,
  Pressable,
  StatusBar,
  StyleSheet,
  ColorSchemeName,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditTodoScreen() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");

  const { id } = useLocalSearchParams();

  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  const router = useRouter();

  const [loaded, error] = useFonts({ Inter_500Medium });

  useEffect(() => {
    async function fetchData() {
      try {
        const value = await AsyncStorage.getItem("TodoApp");
        const storageTodos: Todo[] | null =
          value !== null ? JSON.parse(value) : null;

        if (storageTodos && storageTodos.length) {
          setTodos(storageTodos.sort((a, b) => b.id - a.id));
        }
      } catch (err) {
        console.error(err);
      }
    }

    fetchData();
  }, []);

  const todo = useMemo(
    () => todos.find((todo) => todo.id.toString() === id),
    [todos]
  );

  useEffect(() => {
    if (todo) setTitle(todo.title);
  }, [todo]);

  if (!loaded && !error) return null;

  const handleSave = async () => {
    if (!todo || !title) return;
    const savedTodo = { ...todo, title };
    const newTodos = todos.with(todos.indexOf(todo), savedTodo);

    try {
      await AsyncStorage.setItem("TodoApp", JSON.stringify(newTodos));
      router.push("/");
    } catch (err) {
      console.error(err);
    }
  };

  const styles = createStyles(theme, colorScheme);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          maxLength={30}
          value={title}
          onChangeText={setTitle}
        />
      </View>
      <View style={styles.inputContainer}>
        <Pressable
          style={[styles.saveButton, { backgroundColor: "red" }]}
          onPress={() => setTitle(todo?.title ?? "")}
        >
          <Text>Cancel</Text>
        </Pressable>
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text>Save</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function createStyles(
  theme: (typeof Colors)[keyof typeof Colors],
  colorScheme: ColorSchemeName
) {
  return StyleSheet.create({
    container: {
      flex: 1,
      width: "100%",
      backgroundColor: theme.background,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      padding: 10,
      gap: 6,
      width: "100%",
      maxWidth: 1024,
      marginHorizontal: "auto",
      pointerEvents: "auto",
    },
    input: {
      flex: 1,
      borderColor: "gray",
      borderWidth: 1,
      borderRadius: 5,
      padding: 10,
      marginRight: 10,
      fontSize: 18,
      fontFamily: "Inter_500Medium",
      minWidth: 0,
      color: theme.text,
    },
    saveButton: {
      flexBasis: "50%",
      backgroundColor: theme.button,
      borderRadius: 5,
      padding: 10,
    },
    saveButtonText: {
      fontSize: 18,
      color: colorScheme === "dark" ? "black" : "white",
    },
  });
}
