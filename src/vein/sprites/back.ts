export default import.meta.glob<string>('../../assets/pixel/parts/back/*.png', {
  eager: true, query: '?url', import: 'default'
});
