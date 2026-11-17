declare module '*.png' {
  const source: import('react-native').ImageSourcePropType;
  export default source;
}

declare module '*.svg' {
  const source: { uri: string; width: number; height: number };
  export default source;
}
