import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
export const darkText = '#f5ebdd';
export default function useGlobalStyles() {
  const [stylesState, setStylesState] = useState(() => ({
    text: {
      color: darkText,
    },
  }));
  useEffect(() => {
    const styles = StyleSheet.create({
      text: {
        color: darkText,
      },
    });
    setStylesState(styles);
  }, []);
  return stylesState;
}
