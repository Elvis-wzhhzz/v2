export default import.meta.glob<string>('../../assets/pixel/parts/side/*.png', {
  eager: true, query: '?url', import: 'default'
});
