import React, { useState } from "react";
import { View, Text, FlatList, TextInput, Button, StyleSheet } from "react-native";

export default function PostItem({ item, onAddComment }) {
  const [commentText, setCommentText] = useState("");

  const commentsArray = item.comments
    ? Object.keys(item.comments)
        .map((key) => ({ id: key, ...item.comments[key] }))
        .sort((a, b) => a.timestamp - b.timestamp)
    : [];

  return (
    <View style={styles.post}>
      <Text style={styles.postAuthor}>{item.userName}</Text>
      <Text style={styles.postContent}>{item.content}</Text>

      <FlatList
        data={commentsArray}
        keyExtractor={(comment) => comment.id}
        renderItem={({ item }) => (
          <View style={styles.comment}>
            <Text style={styles.commentAuthor}>{item.userName}</Text>
            <Text>{item.content}</Text>
          </View>
        )}
      />

      <View style={styles.commentInputContainer}>
        <TextInput
          style={styles.commentInput}
          placeholder="Escribe un comentario..."
          value={commentText}
          onChangeText={setCommentText}
        />
        <Button
          title="Responder"
          onPress={() => {
            if (commentText.trim()) {
              onAddComment(item.id, commentText);
              setCommentText("");
            }
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  postAuthor: { fontWeight: "bold", marginBottom: 5 },
  postContent: { marginBottom: 10 },
  comment: {
    paddingLeft: 10,
    paddingTop: 5,
    paddingBottom: 5,
    borderLeftWidth: 2,
    borderLeftColor: "#ddd",
    marginBottom: 5,
  },
  commentAuthor: { fontWeight: "bold" },
  commentInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 5,
    marginRight: 5,
  },
});
