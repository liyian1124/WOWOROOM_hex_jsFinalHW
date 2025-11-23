//api路徑
const baseUrl = "https://livejs-api.hexschool.io/api/livejs/v1/customer/";
const path = "yian";
const productsApiUrl = `${baseUrl}${path}/products`;
const cartsApiUrl = `${baseUrl}${path}/carts`;
const ordersApiUrl = `${baseUrl}${path}/orders`;

let products = [];
let carts = [];
let finalTotal = 0;

const productSelect = document.querySelector(".productSelect");
const productWrap = document.querySelector(".productWrap");
const shoppingCartTableBody = document.querySelector(
  ".shoppingCart-table tbody"
);
const shoppingCartTableFoot = document.querySelector(
  ".shoppingCart-table tfoot"
);
const finalPrice = document.querySelector(
  ".shoppingCart-table tfoot .finalPrice"
);
const discardAllBtn = document.querySelector(".discardAllBtn");

const orderInfoForm = document.querySelector(".orderInfo-form");
const customerName = document.querySelector("#customerName");
const customerPhone = document.querySelector("#customerPhone");
const customerEmail = document.querySelector("#customerEmail");
const customerAddress = document.querySelector("#customerAddress");
const tradeWay = document.querySelector("#tradeWay");
const orderInfoBtn = document.querySelector(".orderInfo-btn");
const constraints = {
  name: {
    presence: { allowEmpty: false, message: "必填" },
  },
  tel: {
    presence: { allowEmpty: false, message: "必填" },
  },
  email: {
    presence: { allowEmpty: false, message: "必填" },
  },
  address: {
    presence: { allowEmpty: false, message: "必填" },
  },
};

orderInfoBtn.addEventListener("click", function (e) {
  e.preventDefault();
  const name = customerName.value.trim();
  const tel = customerPhone.value.trim();
  const email = customerEmail.value.trim();
  const address = customerAddress.value.trim();
  const payment = tradeWay.value;

  const formData = {
    data: {
      user: {
        name,
        tel,
        email,
        address,
        payment,
      },
    },
  };

  customerName.nextElementSibling.textContent = "";
  customerPhone.nextElementSibling.textContent = "";
  customerEmail.nextElementSibling.textContent = "";
  customerAddress.nextElementSibling.textContent = "";

  let errors = validate(formData.data.user, constraints, {fullMessages: false});

  if (!errors) {
    submitOrder(formData);
  } else {
    Object.keys(errors).forEach(function (err) {
      if (err === "name") {
        customerName.nextElementSibling.textContent = errors[err].join("");
      } else if (err === "tel") {
        customerPhone.nextElementSibling.textContent = errors[err].join("");
      } else if (err === "email") {
        customerEmail.nextElementSibling.textContent = errors[err].join("");
      } else if (err === "address") {
        customerAddress.nextElementSibling.textContent = errors[err].join("");
      }
    });
  }
});
//送出訂單
function submitOrder(data) {
  axios
    .post(ordersApiUrl, data)
    .then(function (res) {
      console.log(res.data);
      orderInfoForm.reset();
      getCarts();
    })
    .catch(function (err) {
      console.log(err.response.data.message);
    });
}

//刪除單一購物車品項
shoppingCartTableBody.addEventListener("click", delCart);
function delCart(e) {
  e.preventDefault();
  let id = e.target.dataset.id;
  if (id) {
    let cartsApiUrlId = `${cartsApiUrl}/${id}`;
    axios
      .delete(cartsApiUrlId)
      .then(function (res) {
        carts = res.data.carts;
        finalTotal = res.data.finalTotal;
        renderCarts(carts, finalTotal);
      })
      .catch(function (err) {
        console.log(err.response.data.message);
      });
  }
}

//清空購物車
discardAllBtn.addEventListener("click", delAllCarts);
function delAllCarts(e) {
  e.preventDefault();
  axios
    .delete(cartsApiUrl)
    .then(function (res) {
      carts = res.data.carts;
      finalTotal = res.data.finalTotal;
      renderCarts(carts, finalTotal);
    })
    .catch(function (err) {
      console.log(err.response.data.message);
    });
}

//加入購物車
productWrap.addEventListener("click", addCart);
function addCart(e) {
  e.preventDefault();
  let id = e.target.dataset.id;
  if (id) {
    const data = {
      data: {
        productId: id,
        quantity: 1,
      },
    };
    axios
      .post(cartsApiUrl, data)
      .then(function (res) {
        carts = res.data.carts;
        finalTotal = res.data.finalTotal;
        renderCarts(carts, finalTotal);
      })
      .catch(function (err) {
        console.log(err.response.data.message);
      });
  }
}

//商品篩選功能
productSelect.addEventListener("change", selectFilter);
function selectFilter(e) {
  let category = e.target.value;
  if (category === "全部") {
    renderProducts(products);
    return;
  }
  let targetProducts = [];
  products.forEach((item) => {
    if (item.category === category) {
      targetProducts.push(item);
    }
  });
  renderProducts(targetProducts);
}

//取得購物車
function getCarts() {
  axios
    .get(cartsApiUrl)
    .then(function (res) {
      carts = res.data.carts;
      // console.log(carts);
      finalTotal = res.data.finalTotal;
      // console.log(finalTotal);
      renderCarts(carts, finalTotal);
    })
    .catch(function (err) {
      console.log(err.response.data.message);
    });
}
//取得分類
function getCategories() {
  let unsort = products.map((item) => item.category);
  let sorted = [...new Set(unsort)];
  // console.log(sorted);
  renderCategories(sorted);
}

// 取得產品列表
function getProducts() {
  axios
    .get(productsApiUrl)
    .then(function (res) {
      // console.log(res.data.products);
      products = res.data.products;
      renderProducts(products);
      getCategories();
    })
    .catch(function (err) {
      console.log(err.response.data.message);
    });
}

//渲染購物車
function renderCarts(data, price) {
  let cartList = "";
  data.forEach((item) => {
    cartList += `
      <tr>
        <td>
          <div class="cardItem-title">
            <img src="${item.product.images}" alt="" />
            <p>${item.product.title}</p>
          </div>
        </td>
        <td>NT$${item.product.price}</td>
        <td>${item.quantity}</td>
        <td>NT$${item.product.price * item.quantity}</td>
        <td class="discardBtn">
          <a href="#" class="material-icons" data-id="${item.id}"> clear </a>
        </td>
      </tr>
    `;
  });
  shoppingCartTableBody.innerHTML = cartList;
  finalPrice.textContent = `NT$${price}`;

  if (!carts.length) {
    // shoppingCartTableFoot.style.display = "none";
    orderInfoBtn.setAttribute("disabled", true);
  } else {
    // shoppingCartTableFoot.style.display = "block";
    orderInfoBtn.removeAttribute("disabled");
  }
}
//渲染產品列表分類選項
function renderCategories(data) {
  let categoryList = `<option value="全部" selected>全部</option>`;
  data.forEach((item) => {
    categoryList += `<option value="${item}">${item}</option>`;
  });
  productSelect.innerHTML = categoryList;
}

//渲染產品列表
function renderProducts(data) {
  let productList = "";
  data.forEach((item) => {
    productList += `
      <li class="productCard">
        <h4 class="productType">新品</h4>
        <img
        src="${item.images}" alt="" />
        <a href="#" class="addCardBtn" data-id="${item.id}">加入購物車</a>
        <h3>${item.title}</h3>
        <del class="originPrice">NT$${item.origin_price}</del>
        <p class="nowPrice">NT$${item.price}</p>
      </li>
    `;
  });
  productWrap.innerHTML = productList;
}

function init() {
  getProducts();
  getCarts();
}

init();
