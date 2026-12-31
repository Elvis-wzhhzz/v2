export default import.meta.glob<string>('../../assets/pixel/parts/front/*.png', {
  eager: true, query: '?url', import: 'default'
});
