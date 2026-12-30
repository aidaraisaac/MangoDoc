# MangoDoc — Application mobile (Expo + ONNX hors-ligne)

Application React Native / Expo permettant de **prendre en photo une feuille de manguier** (ou d'en choisir une dans la galerie) et d'identifier la maladie **100 % hors-ligne** sur le téléphone grâce à un modèle **ONNX** entraîné sur `MangoLeafBD` (8 classes).

## Structure

- `../notebooks/02_train_colab_mobilenetv3.ipynb` : notebook **Google Colab GPU** complet (audit, déduplication MD5 + pHash, split stratifié anti-leakage, MobileNetV3-Small PyTorch, évaluation, export `mango_model.onnx` + `model_meta.json`).
- `mobile/assets/model/` : emplacement du modèle exporté (`mango_model.onnx` + `model_meta.json`).
- `mobile/src/services/classifier.ts` : moteur d'inférence **100 % hors-ligne** (`onnxruntime-react-native`, prétraitement JPEG → RGB 224×224 → NCHW normalisé ImageNet → softmax) + **mode démo automatique** dans Expo Go tant que le modèle natif n'est pas compilé.
- `mobile/src/data/diseases.ts` : fiches détaillées en français des 8 classes (`Anthracnose`, `Bacterial Canker`, `Cutting Weevil`, `Die Back`, `Gall Midge`, `Healthy`, `Powdery Mildew`, `Sooty Mould`).

---

## 1. Tester tout de suite dans Expo Go (mode aperçu UI)

```bash
cd mobile
npx expo start
```

Scanne le QR code avec **Expo Go** sur ton téléphone.  
Tu peux déjà tester la caméra, la galerie, l'écran de résultat, l'historique local et le guide des 8 maladies.  
*(Dans Expo Go, le module natif `onnxruntime-react-native` n'est pas inclus dans le binaire Expo Go : l'app passe automatiquement en **Mode démo**.)*

---

## 2. Entraîner l'IA sur Google Colab (GPU gratuit)

1. Compresse le dossier `data/MangoLeafBD/` en `MangoLeafBD.zip`.
2. Upload `MangoLeafBD.zip` dans ton Google Drive (`Mon Drive/mango-disease/MangoLeafBD.zip`).
3. Ouvre `notebooks/02_train_colab_mobilenetv3.ipynb` dans [Google Colab](https://colab.research.google.com/).
4. Active le GPU : **Exécution → Modifier le type d'exécution → GPU T4**.
5. Exécute toutes les cellules : à la fin, Colab télécharge `mango_model.onnx` et `model_meta.json`.

---

## 3. Brancher le modèle ONNX dans l'app

1. Copie `mango_model.onnx` et `model_meta.json` dans `mobile/assets/model/`.
2. Depuis `mobile/`, active le bundle du modèle :

```bash
npm run register-model
```

---

## 4. Lancer l'IA **100 % hors-ligne** sur ton téléphone (sans Android Studio local)

Parce que `onnxruntime-react-native` est un module natif C++/JNI, il ne tourne pas dans Expo Go : il faut un **Development Build** ou un **APK Preview** via **EAS Build** (compilé dans le cloud Expo — 0 Go d'Android Studio requis sur ton PC !).

```bash
npm install -g eas-cli
eas login
eas build --profile preview --platform android
```

Scanne le lien / télécharge l'APK généré et installe-le sur ton téléphone Android : l'application fonctionne alors **100 % hors-ligne**, même en mode avion !

> Pour un Development Build itératif (avec hot reload) :  
> `eas build --profile development --platform android` puis `npx expo start --dev-client`.
