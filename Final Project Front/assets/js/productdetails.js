fetch("./assets/data/products.json")
.then(res => res.json())
.then(data => {

    // (هنا بنجيب الـ اي دي  للتيست، لو مفيش بنجيب اول منتج)
    const id = new URLSearchParams(window.location.search).get("id") || data[0]?.id;
    const product = data.find(p => p.id == id);

    if(!product) return; //  لو المنتج مش موجود

    ////////////////////////////////////getting product info
    document.getElementById("productName").textContent = product.name;
    document.getElementById("price").textContent = "$" + product.price;
    document.getElementById("rateValue").textContent = product.rating + "/5";
    document.querySelector(".ratings-count").textContent = `(${product.reviews.length} Ratings)`;
    document.querySelector(".summary-score strong").textContent = product.rating;
    document.querySelector(".reviews-summary .small-text").textContent = `${product.reviews.length} Ratings`;

    ///////////////////////////////////PRODUCT DETAILS 
    const detailsContainer = document.getElementById("details");
    let detailsArray = product.details.split('. ').filter(item => item.trim() !== "");
    detailsContainer.innerHTML = "";
    detailsArray.forEach(sentence => {
        detailsContainer.innerHTML += `<li>${sentence.trim()}.</li>`;
    });

    /////////////////////////////////////IMAGES
    const mainImg = document.getElementById("mainImage");
    mainImg.src = product.images[0];

    const thumbnails = document.getElementById("thumbnails");
    thumbnails.innerHTML = "";
    product.images.forEach((img, index) => {
        // active class on first image
        let activeClass = index === 0 ? "active" : "";
        thumbnails.innerHTML += `<img src="${img}" class="thumb-img ${activeClass}" onclick="changeImage(this, '${img}')">`;
    });

    // ///////////////////////////////////REVIEWS 
    const reviewsContainer = document.getElementById("reviews");
    reviewsContainer.innerHTML = "";

    product.reviews.forEach(r => {
        // stars 
        let starsHtml = "";
        for(let i = 1; i <= 5; i++) {
            starsHtml += i <= Math.floor(r.rate) ? `<i class="fa-solid fa-star"></i>` : `<i class="fa-regular fa-star"></i>`;
        }
        
        // fake date
        let reviewDate = r.date || "July 5, 2024";

        reviewsContainer.innerHTML += `
            <div class="review-item">
                <div class="review-stars">${starsHtml}</div>
                <div class="review-header">
                    <span class="review-author">By ${r.name}</span>
                    <span class="review-date">${reviewDate}</span>
                </div>
                <div class="review-text">${r.comment}</div>
            </div>
        `;
    });

    // ===== ADD TO CART  =====
   document.getElementById("addCartBtn").onclick = () => {
    let cart = JSON.parse(localStorage.getItem("zen_cart")) || [];
localStorage.setItem("zen_cart", JSON.stringify(cart));


    // added to cart(Toast)
    const toast = document.getElementById("toast");
    toast.textContent = `${product.name} added to cart!`; // عشان تظهر باسم المنتج
    toast.className = "toast show";

    setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
};
    // ===== FAVORITE =====
    const favBtn = document.getElementById("favBtn");
    favBtn.onclick = () => {
        favBtn.classList.toggle("active");
        let icon = favBtn.querySelector("i");
        if(favBtn.classList.contains("active")) {
            icon.classList.remove("fa-regular");
            icon.classList.add("fa-solid");
        } else {
            icon.classList.remove("fa-solid");
            icon.classList.add("fa-regular");
        }
    };

    // ===== SHARE =====
document.getElementById("shareBtn").onclick = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
        const shareToast = document.getElementById("shareToast");
        shareToast.className = "toast show";
        setTimeout(() => { 
            shareToast.className = shareToast.className.replace("show", ""); 
        }, 3000);
    });
};

    // ===== RELATED RANDOM =====
    let related = data.sort(() => 0.5 - Math.random()).slice(0, 10);
    const relatedContainer = document.getElementById("relatedContainer");
    relatedContainer.innerHTML = "";

    related.forEach(p => {
        relatedContainer.innerHTML += `
            <div class="related-card" onclick="goToDetails(${p.id})">
                <img src="${p.images[0]}" alt="${p.name}">
                <p>${p.name}</p>
                <span>$${p.price}</span>
            </div>
        `;
    });

}).catch(err => console.error("Error loading products:", err));

// ===== FUNCTIONS =====
function changeImage(element, src) {
    document.getElementById("mainImage").src = src;
    document.querySelectorAll(".thumb-img").forEach(img => img.classList.remove("active"));
    element.classList.add("active");
}

function goToDetails(id) {
    window.location.href = `productdetails.html?id=${id}`;
}

// SLIDER LOGIC
document.getElementById("nextBtn").onclick = () => {
    document.getElementById("relatedContainer").scrollLeft += 270;
};

document.getElementById("prevBtn").onclick = () => {
    document.getElementById("relatedContainer").scrollLeft -= 270;
};