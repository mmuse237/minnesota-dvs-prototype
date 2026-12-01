// Reveal collapsed guidance when navigating directly to an anchor.
(function () {
    function revealTarget() {
        let id;
        try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
        const target = document.getElementById(id);
        if (!target) return;
        const disclosures = [];
        for (let el = target; el; el = el.parentElement) {
            if (el.matches('details[data-expand-section]')) disclosures.push(el);
        }
        if (!disclosures.length) return;
        disclosures.forEach(el => el.open = true);
        target.scrollIntoView({block: 'start'});
    }
    window.addEventListener('hashchange', revealTarget);
    window.addEventListener('DOMContentLoaded', revealTarget);
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (link && link.hash === location.hash) revealTarget();
    });
})();
