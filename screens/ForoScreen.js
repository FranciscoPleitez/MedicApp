import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
} from "react-native";
import { AuthContext } from "../context/AuthContext";
import { realtimeDB } from "../config/firebase";
import { ref, set, onValue } from "firebase/database";
import uuid from "react-native-uuid";
import PostItem from "../components/PostItem"; 

export default function ForoScreen() {
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState("");

  // Cargar posts desde Firebase
  useEffect(() => {
    const postsRef = ref(realtimeDB, "posts");
    const unsubscribe = onValue(postsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const parsedPosts = Object.keys(data)
        .map((key) => ({ id: key, ...data[key] }))
        .sort((a, b) => b.timestamp - a.timestamp);
      setPosts(parsedPosts);
    });
    return () => unsubscribe();
  }, []);

  // Crear un nuevo post
  const handleAddPost = () => {
    if (!newPostContent.trim()) return;

    const postId = uuid.v4();
    const postRef = ref(realtimeDB, `posts/${postId}`);
    set(postRef, {
      userId: user.uid,
      userName: user.name,
      content: newPostContent,
      timestamp: Date.now(),
      comments: {},
    });
    setNewPostContent("");
  };

  // Añadir comentario a un post
  const handleAddComment = (postId, commentText) => {
    const commentId = Date.now().toString();

    const commentData = {
      content: commentText,
      userId: user.uid,
      userName: user.name,
      timestamp: Date.now(),
    };

    const commentRef = ref(realtimeDB, `posts/${postId}/comments/${commentId}`);
    set(commentRef, commentData)
      .then(() => {
        setPosts((prevPosts) =>
          prevPosts.map((post) => {
            if (post.id === postId) {
              return {
                ...post,
                comments: {
                  ...post.comments,
                  [commentId]: commentData,
                },
              };
            }
            return post;
          })
        );
      })
      .catch((error) => alert(error.message));
  };

  // Renderizar cada post usando el componente PostItem
  const renderPost = ({ item }) => (
    <PostItem item={item} onAddComment={handleAddComment} />
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Foro</Text>
      <TextInput
        style={styles.newPostInput}
        placeholder="Escribe tu publicación..."
        value={newPostContent}
        onChangeText={setNewPostContent}
      />
      <Button title="Publicar" onPress={handleAddPost} />
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        style={{ marginTop: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f9f9f9" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  newPostInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
});
