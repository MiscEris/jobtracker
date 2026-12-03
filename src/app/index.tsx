import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import {
    SafeAreaProvider
} from "react-native-safe-area-context";

export default function Index() {
    const [applications, setApplications] = useState<any[]>([]);
    const router = useRouter();

    useEffect(() => {
        loadApplications();
    }, []);

    const loadApplications = async () => {
        try {
            const stored = await AsyncStorage.getItem(
                "applications"
            );

            if (stored) {
                setApplications(
                    JSON.parse(stored)
                );
            }
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <SafeAreaProvider style={styles.background}>
            <View>
                <Text style={styles.heading}>
                    Job Applications
                </Text>

                {applications.length === 0 ? (
                    <Text style={styles.emptyText}>
                        No applications submitted yet.
                    </Text>
                ) : (
                    <FlatList
                        data={applications}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <Pressable
                                style={styles.card}
                                onPress={() =>
                                    router.push({
                                        pathname: "/applicationForm",
                                        params: {
                                            id: item.id,
                                        },
                                    })
                                }
                            >
                                <Text style={styles.listText}>Company: {item.company}</Text>
                                <Text style={styles.listText}>Job Title: {item.jobTitle}</Text>
                                <Text style={styles.listText}>Status: {item.appStatus}</Text>
                                <Text style={styles.listText}>Date Applied: {item.dateApplied}</Text>
                            </Pressable>
                        )}
                    />
                )}

                <Pressable

                    onPress={() =>
                        router.push("./applicationForm")
                    }
                >
                    <Text style={styles.button}>
                        Add Application
                    </Text>
                </Pressable>
            </View>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: "#000000",
    },
    heading: {
        color: "#ffffff",
        fontSize: 24,
        marginBottom: 20,
    },
    emptyText: {
        color: "#ffffff",
    },
    card: {
        fontSize: 15,
        padding: 12,
        marginBottom: 12,
        borderStyle: "solid",
        borderWidth: 4,
        borderColor: "#ffffff",
        borderRadius: 10,
    },
    listText: {
        color: "#ffffff",
        margin: 2,
        fontSize: 16,
    },
    button: {
        color: "#fdfcfc",
        backgroundColor: "#0e64e7",
        width: 180,
        height: 80,
        borderRadius: 40,

        fontWeight: "bold",
        fontSize: 20,

        textAlign: "center",
        paddingTop: 26,
        alignSelf: "center",
        margin: 12,
    },
});