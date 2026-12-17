const selectText = (element) => {
  const selection = document.getSelection();
  selection.removeAllRanges();
  selection.selectAllChildren(element);
};

export const copyQuery = async (text, sourceElement) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    selectText(sourceElement);
    return false;
  }
};
