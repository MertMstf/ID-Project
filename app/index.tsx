import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Image, Dimensions, StatusBar } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';

const API_KEY = "postavete api key";
const genAI = new GoogleGenerativeAI(API_KEY);
const { width, height } = Dimensions.get('window');

export default function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const scrollViewRef = useRef();

  useEffect(() => {
    if (Platform.OS === 'web') document.title = "CyberEdu AI";
    if (scrollViewRef.current) setTimeout(() => scrollViewRef.current.scrollToEnd({ animated: true }), 150);
  }, [messages, loading]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.6,
      base64: true,
    });
    if (!result.canceled) setSelectedImage(result.assets[0]);
  };

  const sendMessage = async () => {
    if (!input.trim() && !selectedImage) return;
    const userMsg = input;
    const userImg = selectedImage;
    setInput('');
    setSelectedImage(null);
    setMessages(prev => [...prev, { text: userMsg, image: userImg?.uri, sender: 'user' }]);
    setLoading(true);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      let promptParts = [userMsg || "System analysis requested."];
      if (userImg?.base64) promptParts.push({ inlineData: { data: userImg.base64, mimeType: "image/jpeg" } });
      const result = await model.generateContent(promptParts);
      const text = (await result.response).text();
      setMessages(prev => [...prev, { text: text, sender: 'ai' }]);
    } catch (error) {
      setMessages(prev => [...prev, { text: "System Error: " + error.message, sender: 'ai' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.mainWrapper}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      
      <View style={{...StyleSheet.absoluteFillObject, backgroundColor: '#020617'}} />
      <View style={[styles.bgCircle, { top: -50, left: -50, backgroundColor: '#10B981', opacity: 0.1 }]} />
      <View style={[styles.bgCircle, { bottom: height * 0.1, right: -100, backgroundColor: '#3B82F6', opacity: 0.08, width: 400, height: 400 }]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        
        <View style={styles.headerWrapper}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <LinearGradient colors={['#10B981', '#059669']} style={styles.headerAvatar}>
                <Text style={{fontSize: 20}}>🤖</Text>
              </LinearGradient>
              <View>
                <Text style={styles.headerTitle}>CyberEdu AI</Text>
                <Text style={styles.statusText}>• Core Online</Text>
              </View>
            </View>
          </View>
        </View>

        <ScrollView style={styles.chatArea} ref={scrollViewRef}>
          {messages.length === 0 ? (
            <View style={styles.welcomeBox}>
               <Text style={styles.welcomeEmoji}>⚡</Text>
               <Text style={styles.welcomeTitle}>Terminal Ready</Text>
               <Text style={styles.welcomeText}>Send a message or upload an image for AI processing.</Text>
            </View>
          ) : (
            messages.map((m, i) => (
              <View key={i} style={[styles.messageRow, m.sender === 'user' ? styles.userRow : styles.aiRow]}>
                <View style={[styles.bubble, m.sender === 'user' ? styles.userBubble : styles.aiBubble]}>
                  {m.image && <Image source={{ uri: m.image }} style={styles.chatImage} />}
                  <Text style={m.sender === 'user' ? styles.userMsgText : styles.aiMsgText}>{m.text}</Text>
                </View>
              </View>
            ))
          )}
          {loading && <ActivityIndicator color="#10B981" style={{marginVertical: 20}} />}
        </ScrollView>

        <View style={styles.bottomSection}>
          <View style={styles.inputContainer}>
            <TouchableOpacity onPress={pickImage} style={styles.iconBtn}><Text style={{fontSize: 20}}>📁</Text></TouchableOpacity>
            <TextInput 
              style={styles.input} 
              placeholder="Query system..." 
              value={input} 
              onChangeText={setInput} 
              placeholderTextColor="#475569"
            />
            <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
              <Text style={{color: '#fff', fontWeight: 'bold'}}>EXECUTE</Text>
            </TouchableOpacity>
          </View>
        </View>

      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainWrapper: { flex: 1 },
  bgCircle: { position: 'absolute', width: 300, height: 300, borderRadius: 150 },
  container: { flex: 1 },
  headerWrapper: { padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', padding: 15, borderRadius: 18, borderWidth: 1, borderColor: '#334155' },
  headerAvatar: { width: 44, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#F8FAFC' },
  statusText: { fontSize: 12, color: '#10B981', fontWeight: '600' },
  chatArea: { flex: 1, padding: 15 },
  welcomeBox: { alignItems: 'center', marginTop: 120 },
  welcomeEmoji: { fontSize: 60, marginBottom: 10 },
  welcomeTitle: { fontSize: 22, fontWeight: 'bold', color: '#F8FAFC' },
  welcomeText: { color: '#64748B', textAlign: 'center', marginTop: 10, maxWidth: 250 },
  messageRow: { marginBottom: 15, flexDirection: 'row' },
  userRow: { justifyContent: 'flex-end' },
  aiRow: { justifyContent: 'flex-start' },
  bubble: { padding: 15, borderRadius: 15, maxWidth: '85%' },
  userBubble: { backgroundColor: '#10B981', borderBottomRightRadius: 2 },
  aiBubble: { backgroundColor: '#0F172A', borderBottomLeftRadius: 2, borderWidth: 1, borderColor: '#334155' },
  userMsgText: { color: '#fff', fontSize: 15 },
  aiMsgText: { color: '#CBD5E1', fontSize: 15 },
  chatImage: { width: 180, height: 180, borderRadius: 10, marginBottom: 8 },
  bottomSection: { padding: 20, paddingBottom: 35 },
  inputContainer: { flexDirection: 'row', backgroundColor: '#1E293B', borderRadius: 15, padding: 8, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  iconBtn: { padding: 10 },
  input: { flex: 1, color: '#F8FAFC', paddingHorizontal: 10 },
  sendBtn: { backgroundColor: '#10B981', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 8 }
});