import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {Avatar as AvatarElement} from "react-native-elements";

export default function HomeScreen(){
  return(
    <SafeAreaView style={styles.main}>
      {/* Header */}
      <ThemedView style={styles.header}>
        <ThemedText style={styles.titleHeader}>
          My BIBLE
        </ThemedText>
        <ThemedText>
          Version Louis Segond
        </ThemedText>
      </ThemedView>
      {/* Body*/}
      <ThemedView style={styles.body}>
        <ThemedView style={styles.containerVerseOfTheDay}>
          <ThemedText style={styles.titleVerseOfTheDay}>Verset du jour</ThemedText>
          <ThemedText style={styles.textVerseOfTheDay}>
            "Car Dieu a tant aime le monde qu'il a donne son Fils unique..."
          </ThemedText>
          <ThemedText style={styles.textVerseOfTheDayReference}>Jean 3:16</ThemedText>
        </ThemedView>
        <ThemedView style={styles.containerContinuation}>
           <ThemedText style={styles.titleReading}>Continuer la lecture</ThemedText>
           <ThemedView style={styles.containerReading}>
            <ThemedView style={styles.avatarContinuation}>
               <AvatarElement rounded title="Mt" containerStyle={{ backgroundColor: '#a4480a',justifyContent:'center' }} size={36}></AvatarElement>
            </ThemedView>
            <ThemedView style={styles.textContinuation}>
              <ThemedText style={styles.titleVerse}>Matthieu 5</ThemedText>
              <ThemedText style={styles.textTitle}>Les Beatitudes</ThemedText>
              <ThemedText style={styles.textChapter}>Chapitre 5/29</ThemedText>
            </ThemedView>
           </ThemedView>
        </ThemedView>
        
        <ThemedView style={styles.containerTestament}>
          <ThemedText style={styles.titleTestament}>Acces rapide</ThemedText>
          <ThemedView style={{flex:1,flexDirection:'column'}}>
            <ThemedView style={{flex:1,flexDirection:'row',gap:15}}>
              <ThemedView style={{flex:1,backgroundColor:"#a4480a" ,alignItems:'center',justifyContent:'center',borderRadius:10,borderColor:"#282727",borderWidth:2,padding:15}} >
                <ThemedText style={{fontSize:20,fontWeight:'bold'}}>Ancien Testament</ThemedText>
                <ThemedText style={{fontSize:10}}>39 livres</ThemedText>
              </ThemedView>
               <ThemedView style={{flex:1,backgroundColor:"#a4480a" ,alignItems:'center',justifyContent:'center',borderRadius:10,borderColor:"#282727",borderWidth:2,padding:15}} >
                <ThemedText style={{fontSize:20,fontWeight:'bold'}} >Nouveau Testament</ThemedText>
                <ThemedText style={{fontSize:10}} >27 livres</ThemedText>
               </ThemedView>
            </ThemedView>
            <ThemedView style={{flex:1,flexDirection:'row',borderRadius:10,borderColor:"#282727",borderWidth:2,marginTop:15}}>
              <ThemedView style={{flex:1,flexDirection:'column', alignItems:'center',justifyContent:'center'}}>
                <ThemedText style={{color:"#a4480a", fontWeight:"bold", fontSize:20}}>12</ThemedText>
                <ThemedText style={styles.textTitle} >Favoris</ThemedText>
              </ThemedView>
              <ThemedView style={{flex:1,flexDirection:'column', alignItems:'center',justifyContent:'center'}} >
                <ThemedText style={{color:"#a4480a", fontWeight:"bold", fontSize:20}}>45</ThemedText>
                <ThemedText style={styles.textTitle} >Jours lus</ThemedText>
              </ThemedView>
              <ThemedView style={{flex:1,flexDirection:'column', alignItems:'center',justifyContent:'center'}} >
                <ThemedText style={{color:"#a4480a", fontWeight:"bold", fontSize:20}} >8%</ThemedText>
                <ThemedText style={styles.textTitle} >Progression</ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>
          <ThemedView></ThemedView>
        </ThemedView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  main:{
    flex:1,
  },
  header:{
    alignItems:'center',
    justifyContent:'center',
    fontFamily:'Poppins-Regular',
    fontSize:20,
    paddingTop:50,
    backgroundColor:'#a4480a',
  },
  titleHeader:{
    fontSize:20,
    fontWeight:'bold'
  },
  textHeader:{
    fontSize:16,
  },
  body:{
    flex:1,
    padding:15,
  },
  containerVerseOfTheDay:{
    padding:15,
    borderRadius:10,
    borderColor:"#282727",
    borderWidth:2,
  },
  titleVerseOfTheDay:{
    fontSize:14,
    fontWeight:'bold',
    color:'#a4480a',
  },
  textVerseOfTheDay:{
    fontSize:10,
    fontStyle:'italic'
  },
  textVerseOfTheDayReference:{
    fontSize:10,
    color:'#a4480a'
  },
  containerContinuation:{
    marginTop:15,
  },
  containerReading:{
    flex:1,
    flexDirection:'row',
    borderRadius:10,
    borderColor:"#282727",
    borderWidth:2,
    padding:15,
    gap:15,
  },
  titleReading:{
    fontSize:14,
    fontWeight:'bold',
    marginBottom:5,
  },
  avatarContinuation:{
    alignItems:'center',
    justifyContent:'center',
  },
  textContinuation:{
    justifyContent:'center'
  },
  titleVerse:{
    fontSize:14,
    fontWeight:'bold',
  },
  textTitle:{
    color:'#282727',
    fontSize:12,
  },
  textChapter:{
    fontSize:10,
    color:'#a4480a'
  },
  containerTestament:{
    marginTop:15
  },
  titleTestament:{
    fontSize:14,
    fontWeight:'bold',
    marginBottom:5,
  },
})