/* Syntropy Earth -- "Who it is for" on the home page. Added 19 December 2026.
   Opens a door when the page is reached by its own link, for example
   syntropyearth.com/#funders, so an outreach note can point at one door.
   Without this file every door still opens on a click or a tap. */
(function () {
  var IDS = ['funders', 'employers', 'schools', 'governments', 'insurers'];
  function go() {
    var id = (location.hash || '').replace('#', '');
    if (IDS.indexOf(id) < 0) return;
    var d = document.getElementById(id);
    if (!d) return;
    d.open = true;
    setTimeout(function () { try { d.scrollIntoView({ block: 'start' }); } catch (e) { d.scrollIntoView(); } }, 60);
  }
  window.addEventListener('hashchange', go);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
