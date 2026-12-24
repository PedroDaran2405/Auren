import * as ImagePicker from 'expo-image-picker';
/** Opens the system gallery and returns a square picture as base64, or null when nothing was chosen. */
export async function pickAvatar():Promise<string|null> {
 const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:.8,base64:true});
 return result.canceled?null:result.assets[0]?.base64??null;
}
