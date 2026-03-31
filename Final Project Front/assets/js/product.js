let currentPage = 1;
const itemsPerPage = 15;
let filteredProducts = [];

document.addEventListener("DOMContentLoaded", function () {

  // ===============================
  // Data
  // ===============================
  let allProducts = [];


  // ===============================
  //  GET CATEGORY FROM URL 
  // ===============================
  function getCategoryFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get("category") || "all";
  }

  function setCategoryUI(category) {
    const categoryInputs = document.querySelectorAll(".category-filter");
    categoryInputs.forEach(input => {
      input.checked = input.value === category;
    });
  }


  // ===============================
  // Fetch JSON
  // ===============================
  fetch("./assets/data/products.json")
    .then(res => res.json())
    .then(data => {
      allProducts = data;

      const categoryFromURL = getCategoryFromURL();

      if (categoryFromURL !== "all") {
        filteredProducts = allProducts.filter(p => p.category === categoryFromURL);
      } else {
        filteredProducts = allProducts;
      }

      setCategoryUI(categoryFromURL);
      displayProducts(filteredProducts);
      updateTitle(categoryFromURL);
    })
    .catch(err => console.log(err));
  //========================================
  const clearBtn = document.getElementById("clearFilters");

  clearBtn.addEventListener("click", () => {

    // reset category
    categoryInputs.forEach(input => {
      input.checked = input.value === "all";
    });

    // reset scents
    scentInputs.forEach(input => input.checked = false);

    // reset price range
    priceRangeInputs.forEach(input => input.checked = false);

    // reset price inputs
    minInput.value = "";
    maxInput.value = "";

    // إعادة الفلترة
    filterProducts();
  });
  // ===============================
  // Display Products
  // ===============================
  function displayProducts(products) {

    const container = document.getElementById("productsContainer");
    if (!container) return;

    container.innerHTML = "";

    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    const paginatedItems = products.slice(start, end);

    paginatedItems.forEach(p => {
      container.innerHTML += `
      <div class="card" onclick="goToDetails(${p.id})">
        <img src="${p.images[0]}" alt="${p.name}">
        <h4>${p.name}</h4>
        <p>$${p.price}</p>
      </div>
    `;
    });

    document.getElementById("itemsCount").textContent =
      products.length + " Items";

    setupPagination(products);
  }


  // ===============================
  // Pagination
  // ===============================
  function setupPagination(products) {

    const pagination = document.getElementById("pagination");
    if (!pagination) return;

    pagination.innerHTML = "";

    const pageCount = Math.ceil(products.length / itemsPerPage);

    if (currentPage > 1) {
      const prev = document.createElement("button");
      prev.textContent = "Prev";
      prev.onclick = () => {
        currentPage--;
        displayProducts(filteredProducts);
      };
      pagination.appendChild(prev);
    }

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement("button");
      btn.textContent = i;

      if (i === currentPage) {
        btn.classList.add("active");
      }

      btn.onclick = () => {
        currentPage = i;
        displayProducts(filteredProducts);
      };

      pagination.appendChild(btn);
    }

    if (currentPage < pageCount) {
      const next = document.createElement("button");
      next.textContent = "Next";
      next.onclick = () => {
        currentPage++;
        displayProducts(filteredProducts);
      };
      pagination.appendChild(next);
    }
  }


  // ===============================
  // Title
  // ===============================
  function updateTitle(category) {
    const title = document.getElementById("pageTitle");

    if (category === "all") {
      title.textContent = "All Products";
    } else {
      title.textContent =
        category.charAt(0).toUpperCase() + category.slice(1);
    }
  }


  // ===============================
  // Inputs
  // ===============================
  const minInput = document.getElementById("minPrice");
  const maxInput = document.getElementById("maxPrice");
  const categoryInputs = document.querySelectorAll(".category-filter");
  const scentInputs = document.querySelectorAll(".scent-filter");
  const scentSearchInput = document.getElementById("scentSearch");
  const priceRangeInputs = document.querySelectorAll(".price-range-filter");
  const sortSelect = document.getElementById("sortSelect");



  // ===============================
  // Get Category
  // ===============================
  function getSelectedCategory() {
    let selected = "all";

    categoryInputs.forEach(input => {
      if (input.checked) {
        selected = input.value;
      }
    });

    return selected;
  }


  // ===============================
  // Get Scents
  // ===============================
  function getSelectedScents() {
    let selected = [];

    scentInputs.forEach(input => {
      if (input.checked) {
        selected.push(input.value.toLowerCase().trim());
      }
    });

    return selected;
  }

  // ===============================
  // Get Price Ranges
  // ===============================
  function getSelectedPriceRanges() {
    let ranges = [];

    priceRangeInputs.forEach(input => {
      if (input.checked) {
        ranges.push(input.value);
      }
    });

    return ranges;
  }


  // ===============================
  // Filters Count
  // ===============================
  function updateFiltersCount() {
    let count = 0;

    categoryInputs.forEach(input => {
      if (input.checked && input.value !== "all") {
        count++;
      }
    });

    scentInputs.forEach(input => {
      if (input.checked) {
        count++;
      }
    });

    priceRangeInputs.forEach(input => {
      if (input.checked) {
        count++;
      }
    });

    document.getElementById("filtersCount").textContent = count;
  }


  // ===============================
  // Filter + Sort
  // ===============================
  function filterProducts() {

    currentPage = 1;

    const min = parseFloat(minInput?.value) || 0;
    const max = parseFloat(maxInput?.value) || Infinity;

    const category = getSelectedCategory();
    const scents = getSelectedScents();
    const priceRanges = getSelectedPriceRanges();
    const searchValue = scentSearchInput?.value.toLowerCase().trim() || "";

    let filtered = allProducts.filter(p => {

      let matchPrice = false;

      if (priceRanges.length === 0) {
        matchPrice = p.price >= min && p.price <= max;
      } else {
        matchPrice = priceRanges.some(range => {
          const [minR, maxR] = range.split("-").map(Number);
          return p.price >= minR && p.price <= maxR;
        });
      }

      const matchCategory =
        category === "all" || p.category === category;

      // const matchScent =
      //   scents.length === 0 || scents.includes(p.scent);
      const productScent = p.scent?.toLowerCase().trim();

      const matchScent =
        (
          scents.length === 0 ||
          scents.includes(productScent)
        )
        &&
        (
          searchValue === "" ||
          productScent.includes(searchValue)
        );

      return matchPrice && matchCategory && matchScent;
    });

    const sortValue = sortSelect?.value;

    if (sortValue === "low") {
      filtered.sort((a, b) => a.price - b.price);
    }

    if (sortValue === "high") {
      filtered.sort((a, b) => b.price - a.price);
    }

    if (sortValue === "newest") {
      filtered.sort((a, b) => b.id - a.id);
    }

    if (sortValue === "oldest") {
      filtered.sort((a, b) => a.id - b.id);
    }

    filteredProducts = filtered;

    displayProducts(filteredProducts);
    updateFiltersCount();
    updateTitle(category);
  }


  // ===============================
  // Events
  // ===============================
  minInput?.addEventListener("input", filterProducts);
  maxInput?.addEventListener("input", filterProducts);

  categoryInputs.forEach(input => {
    input.addEventListener("change", filterProducts);
  });

  scentInputs.forEach(input => {
    input.addEventListener("change", filterProducts);
  });

  priceRangeInputs.forEach(input => {
    input.addEventListener("change", () => {
      minInput.value = "";
      maxInput.value = "";
      filterProducts();
    });
  });

  sortSelect?.addEventListener("change", filterProducts);
  scentSearchInput?.addEventListener("input", filterProducts);


});



// ===============================
// Go To Details
// ===============================
function goToDetails(id) {
  window.location.href = `productdetails.html?id=${id}`;
}














// كود تشغيل الدروب داون للفلاتر في الموبايل
document.querySelectorAll('.filter-section h4').forEach(header => {
    header.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            const section = header.parentElement;
            section.classList.toggle('active');
        }
    });
});