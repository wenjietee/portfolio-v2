/**
 * Trims "https://" or "http://" from a URL.
 * @param {string} url - URL to trim.
 * @returns {string} - trimmed URL.
 */
export const trimUrl = (url) => {
    return url.replace(/^https?:\/\//, '');
};

/**
 * Whether a point on screen is over actual letters, not just inside a text block.
 * @param {Element} element - Element under the point.
 * @param {number} x
 * @param {number} y
 * @returns {boolean}
 */
export const isOverText = (element, x, y) => {
    const range = document.createRange();
    return Array.from(element.childNodes).some((node) => {
        if (node.nodeType !== Node.TEXT_NODE || !node.data.trim()) return false;
        range.selectNodeContents(node);
        return Array.from(range.getClientRects()).some(
            (rect) => x >= rect.left - 4 && x <= rect.right + 4 && y >= rect.top && y <= rect.bottom,
        );
    });
};
