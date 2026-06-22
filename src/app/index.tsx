import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Button, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const processOCR = async (base64Image: string) => {
    setLoading(true);
    setExtractedText('');
    
    try {
      const data = new FormData();
      data.append('base64Image', `data:image/jpeg;base64,${base64Image}`);
      data.append('language', 'por');
      data.append('isOverlayRequired', 'false');

      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        headers: {
          apikey: 'helloworld',
          // O "User-Agent" ajuda a contornar bloqueios de segurança
          'User-Agent': 'Mozilla/5.0', 
        },
        body: data,
      });

      const result = await response.json();
      
      if (result.IsErroredOnProcessing) {
        setExtractedText('Erro no motor OCR. Tente uma imagem com mais luz.');
      } else {
        setExtractedText(result.ParsedResults?.[0]?.ParsedText || 'Nenhum texto detectado.');
      }
    } catch (error) {
      setExtractedText('Erro de rede. A API pode estar lotada, tente novamente em um instante.');
    } finally {
      setLoading(false);
    }
  };

  // AGORA a função está declarada corretamente dentro do componente
  const pickImage = async () => {
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, 
      aspect: [4, 3],
      base64: true, 
      quality: 0.1, 
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri);
      processOCR(result.assets[0].base64 as string);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Protótipo Forzy OCR</Text>
      
      <Button title="Escanear Texto" onPress={pickImage} />

      {image && <Image source={{ uri: image }} style={styles.image} />}

      {loading && <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />}

      {extractedText !== '' && !loading && (
        <View style={styles.resultContainer}>
          <Text style={styles.subtitle}>Texto Extraído:</Text>
          <Text style={styles.text}>{extractedText}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexGrow: 1, 
    alignItems: 'center', 
    padding: 20, 
    paddingTop: 60,
    backgroundColor: '#fff'
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 30 
  },
  image: { 
    width: 300, 
    height: 300, 
    resizeMode: 'contain', 
    marginVertical: 20 
  },
  resultContainer: { 
    width: '100%', 
    marginTop: 20, 
    padding: 15, 
    backgroundColor: '#f8f9fa', 
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6'
  },
  subtitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginBottom: 10,
    color: '#333'
  },
  text: { 
    fontSize: 16,
    color: '#444' 
  },
});