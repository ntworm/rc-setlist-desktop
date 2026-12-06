/*
 * Landing page demo only. Inside a frame, scrollIntoView also scrolls the
 * page around the frame, so the app following its current song would drag the
 * visitor back up the page. Here it moves the app's own list and nothing else.
 */
Element.prototype.scrollIntoView = function scrollInsideFrame() {
  const scroller = this.closest('.scroll');
  if (!scroller) return;
  const box = this.getBoundingClientRect();
  const view = scroller.getBoundingClientRect();
  if (box.top < view.top) scroller.scrollTop -= view.top - box.top;
  else if (box.bottom > view.bottom) scroller.scrollTop += box.bottom - view.bottom;
};
