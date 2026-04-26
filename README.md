### Creation du projet 
```bash
   npx create-expo-app@latest
```
### Des noyaux qu'on a besoin d'installer
#### Asynstorage
Depuis quelques années, il ne fait plus partie du "noyau" de React Native. Il faut installer la version communautaire :
```bash
   npx expo install @react-native-async-storage/async-storage
   # Ou avec npm/yarn si on n'utilises pas Expo
   npm install @react-native-async-storage/async-storage
```