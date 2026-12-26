import { Image, StyleSheet, View } from "react-native";

const mark = require("../../assets/dz23-juridico-mark.png");

export function BrandMark({ size = 48 }: { size?: number }) {
  return (
    <View
      accessible
      accessibilityLabel="DZ23 Jurídico.IA"
      style={[styles.frame, { height: size, width: size }]}
    >
      <Image
        accessibilityLabel="DZ23 Jurídico.IA"
        resizeMode="contain"
        source={mark}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignItems: "center", justifyContent: "center" },
  image: { height: "100%", width: "100%" },
});
