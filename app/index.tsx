import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Octicons from "@expo/vector-icons/Octicons";
import { data, Todo } from "@/data/todos";
import { useEffect, useState } from "react";
import {
  Appearance,
  ColorSchemeName,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Inter_500Medium, useFonts } from "@expo-google-fonts/inter";
import { Colors } from "@/constants/theme";
import Animated, { LinearTransition } from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const [todos, setTodos] = useState<typeof data>([]);
  const [text, setText] = useState("");

  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  const router = useRouter()

  const [loaded, error] = useFonts({ Inter_500Medium });

  useEffect(() => {
    async function fetchData() {
      try {
        const value = await AsyncStorage.getItem("TodoApp");
        const storageTodos: Todo[] | null =
          value !== null ? JSON.parse(value) : null;

        if (storageTodos && storageTodos.length) {
          setTodos(storageTodos.sort((a, b) => b.id - a.id));
        } else {
          setTodos(data.sort((a, b) => b.id - a.id));
        }
      } catch (err) {
        console.error(err);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    async function storeData() {
      try {
        await AsyncStorage.setItem("TodoApp", JSON.stringify(todos));
      } catch (err) {
        console.error(err);
      }
    }

    storeData();
  }, [todos]);

  if (!loaded && !error) return null;

  const addTodo = () => {
    if (text.trim()) {
      const newId = todos.length > 0 ? todos[0].id + 1 : 1;
      setTodos([{ id: newId, title: text, completed: false }, ...todos]);
      setText("");
    }
  };

  const toggleTodo = (id: number) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const removeTodo = (id: number) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const handlePress = (id: number) => router.push(`/todos/${id}`)

  const styles = createStyles(theme, colorScheme);

  const renderItem = (todo: Todo) => (
    <View style={styles.todoItem}>
      <Pressable
        onPress={() => handlePress(todo.id)}
        onLongPress={() => toggleTodo(todo.id)}
      >
        <Text
          style={[styles.todoText, todo.completed && styles.completedText]}
        >
          {todo.title}
        </Text>
      </Pressable>
      <Pressable onPress={() => removeTodo(todo.id)}>
        <MaterialCommunityIcons
          name="delete-circle"
          size={30}
          color="red"
          selectable={undefined}
        />
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          maxLength={30}
          placeholder="Add new todo"
          placeholderTextColor="gray"
          value={text}
          onChangeText={setText}
        />
        <Pressable style={styles.addButton} onPress={addTodo}>
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
        <Pressable
          onPress={() =>
            Appearance.setColorScheme(
              colorScheme === "light" ? "dark" : "light"
            )
          }
        >
          <Text>
            <Octicons
              name={colorScheme === "dark" ? "moon" : "sun"}
              size={36}
              selectable={undefined}
              color={theme.text}
            />
          </Text>
        </Pressable>
      </View>
      <Animated.FlatList
        data={todos}
        contentContainerStyle={{ flex: 1 }}
        keyExtractor={(todo) => todo.id.toString()}
        renderItem={({ item }) => renderItem(item)}
        itemLayoutAnimation={LinearTransition}
        keyboardDismissMode="on-drag"
      />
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
      backgroundColor: theme.background,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 10,
      padding: 10,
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
    addButton: {
      backgroundColor: theme.button,
      borderRadius: 5,
      padding: 10,
    },
    addButtonText: {
      fontSize: 18,
      color: colorScheme === "dark" ? "black" : "white",
    },
    todoItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 4,
      padding: 10,
      borderBottomColor: "gray",
      borderBottomWidth: 1,
      width: "100%",
      maxWidth: 1024,
      marginHorizontal: "auto",
      pointerEvents: "auto",
    },
    todoText: {
      flex: 1,
      fontSize: 18,
      fontFamily: "Inter_500Medium",
      color: theme.text,
    },
    completedText: {
      textDecorationLine: "line-through",
      color: "gray",
    },
  });
}
