# 🥭 MangoDoc — Détection de maladies des feuilles de manguier (IA hors-ligne + Expo)

Projet complet pour entraîner un classifieur d'images sur **MangoLeafBD** (4 000 images, 8 classes) via **Google Colab (GPU gratuit)** et exécuter la détection **100 % hors-ligne** dans une application mobile **React Native / Expo**.

## Architecture du dépôt

```text
mango-disease/
├── data/
│   └── MangoLeafBD/                       # 8 classes × 500 images (.jpg RGB)
├── models/                                # Modèles exportés (optionnel en copie locale)
├── notebooks/
│   ├── 01_eda.ipynb                       # Exploration initiale
│   └── 02_train_colab_mobilenetv3.ipynb   # Notebook Google Colab complet (entraînement + export ONNX)
└── mobile/                                # Application mobile Expo (TypeScript)
    ├── assets/model/                      # Déposer mango_model.onnx + model_meta.json ici
    ├── src/
    │   ├── data/diseases.ts               # Fiches maladies en français (8 classes)
    │   ├── services/classifier.ts         # Inférence ONNX hors-ligne + mode démo Expo Go
    │   ├── screens/                       # Scanner caméra, Historique, Guide IA
    │   └── components/                    # Résultat détaillé, badges, fiches maladies
    ├── app.json                           # Permissions + plugin onnxruntime-react-native
    ├── metro.config.js                    # Support des assets .onnx / .ort
    └── eas.json                           # Profils EAS Development Build / APK Preview
```

## Audit rapide du dataset local (`data/MangoLeafBD`)

- **4 000 images** RGB `.jpg`, **0 fichier corrompu**
- **8 classes équilibrées** (500 images chacune) : `Anthracnose`, `Bacterial Canker`, `Cutting Weevil`, `Die Back`, `Gall Midge`, `Healthy`, `Powdery Mildew`, `Sooty Mould`
- **21 doublons MD5 exacts** (0 doublon inter-classes) → déduplication MD5 + regroupement `phash` intégrés dans le notebook Colab pour un score test honnête sans *data leakage*.

## Guide en 4 étapes

1. **Tester l'UI tout de suite** : `cd mobile` puis `npx expo start` (scanne avec Expo Go — mode démo automatique).
2. **Entraîner sur Google Colab** : zip `data/MangoLeafBD/`, ouvre `notebooks/02_train_colab_mobilenetv3.ipynb` sur Colab (GPU T4), lance tout et récupère `mango_model.onnx` + `model_meta.json`.
3. **Brancher le modèle** : copie les 2 fichiers dans `mobile/assets/model/` puis lance `npm run register-model` dans `mobile/`.
4. **Compiler l'APK hors-ligne** : depuis `mobile/`, lance `eas build --profile preview --platform android` (cloud Expo, aucun Android Studio requis).

Voir [mobile/README.md](./mobile/README.md) pour les détails techniques.
