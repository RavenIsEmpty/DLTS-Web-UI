// Simple script for DLTS Dashboard

document.addEventListener("DOMContentLoaded", function () {
  console.log("DLTS Dashboard Loaded");

  // Add active class handling for sidebar if not hardcoded (though it is hardcoded per page for now)
  const currentPath = window.location.pathname.split("/").pop();
  const navLinks = document.querySelectorAll(".sidebar .nav-link");

  // Optional: Auto-activate link based on filename if we weren't hardcoding "active" in HTML
  /*
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    */
});
