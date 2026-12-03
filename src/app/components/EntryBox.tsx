import { StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
    name: string;
    text: string;
    errorMsg?: string;
    setText: (text: string) => void;
};


const EntryBox = ({ name, text, errorMsg, setText }: Props) => {


    return (
        <View style={styles.viewCard}>
            <Text style={styles.boxName}>{name}</Text>
            <TextInput style={styles.inputStyle}
                placeholder={`Enter ${name}`}
                placeholderTextColor="#cbcbcb"
                value={text}
                onChangeText={setText}
            />
            {errorMsg && (
                <Text style={styles.errorStyle}>
                    {errorMsg}
                </Text>
            )}
        </View>

    );
};
//Conditional styling for error message so its absence doesnt take up space on the form

export default EntryBox;

const styles = StyleSheet.create({
    viewCard: {
        borderStyle: "solid",
        borderWidth: 5,
        borderColor: "#000000",
        borderRadius: 10,
        backgroundColor: "#b6bdcc",
    },
    boxName: {
        textAlign: "left",
        color: "#16161b",
        fontWeight: "bold",
        fontSize: 25,
        marginVertical: 5,
        marginLeft: 10,
    },
    inputStyle: {
        fontSize: 20,
        color: "#000000",
        width: "auto",
        height: 72,
        borderRadius: 5,
        backgroundColor: "#f6f7f9",
    },
    errorStyle: {
        fontSize: 18,
        fontWeight: "500",
        color: "#f11c1c",

        margin: 5,
    }
});
