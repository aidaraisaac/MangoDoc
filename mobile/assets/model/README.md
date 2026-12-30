# Modèle IA hors-ligne (ONNX)

Dépose ici les 2 fichiers générés par `notebooks/02_train_colab_mobilenetv3.ipynb` sur Google Colab :

- `mango_model.onnx` (fichier unique autonome, opset 17)
- `model_meta.json` (remplace le placeholder actuel)

Puis active le modèle dans l'app en lançant depuis `mobile/` :

```bash
npm run register-model
```

(Cela met automatiquement à jour `src/services/modelAsset.ts` pour bundler `mango_model.onnx`.)
