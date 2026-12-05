import useGlobalStyles from '@assets/style';
import { reloadAppAsync } from 'expo';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
export type Props = {
  error: Error;
};
const FallbackComponent = (props: Props) => {
  const globalStyles = useGlobalStyles();
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={[styles.title, globalStyles.text]}>Ups!</Text>
        <Text style={[styles.subtitle, globalStyles.text]}>Telah terjadi crash</Text>
        <Text style={[styles.error, globalStyles.text]}>{props.error.toString()}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            reloadAppAsync();
          }}>
          <Text style={[styles.buttonText, globalStyles.text]}>Reload aplikasi</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
export default FallbackComponent;
function useStyles() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  return useMemo(() => {
    return StyleSheet.create({
      container: {
        backgroundColor: isDarkMode ? '#242424' : '#fafafa',
        flex: 1,
        justifyContent: 'center',
      },
      content: {
        marginHorizontal: 16,
      },
      title: {
        fontSize: 48,
        fontWeight: '300',
        paddingBottom: 16,
      },
      subtitle: {
        fontSize: 32,
        fontWeight: '800',
      },
      error: {
        paddingVertical: 16,
      },
      button: {
        backgroundColor: '#2196f3',
        borderRadius: 50,
        padding: 16,
        marginBottom: 8,
      },
      buttonText: {
        color: '#fff',
        fontWeight: '600',
        textAlign: 'center',
      },
    });
  }, [isDarkMode]);
}
