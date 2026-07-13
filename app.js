const path = require("node:path");

const express = require("express");
const session = require("express-session");
const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/productSchema");
const Order = require("./models/orderSchema");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "templates"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "development-only-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 2 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  }),
);

function ensureCart(req) {
  if (!Array.isArray(req.session.cart)) {
    req.session.cart = [];
  }
  return req.session.cart;
}

function requireAdmin(req, res, next) {
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredPassword) {
    return res
      .status(503)
      .send("Admin access is disabled. Configure ADMIN_PASSWORD in your environment.");
  }

  const authorization = req.get("authorization") || "";
  const [scheme, encodedCredentials] = authorization.split(" ");

  if (scheme === "Basic" && encodedCredentials) {
    const credentials = Buffer.from(encodedCredentials, "base64").toString("utf8");
    const separatorIndex = credentials.indexOf(":");
    const password = separatorIndex >= 0 ? credentials.slice(separatorIndex + 1) : "";

    if (password === configuredPassword) {
      return next();
    }
  }

  res.set("WWW-Authenticate", 'Basic realm="Chuckie Admin"');
  return res.status(401).send("Authentication required.");
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/admin", requireAdmin, (_req, res) => {
  res.render("admin");
});

app.get("/", async (req, res, next) => {
  try {
    const cart = ensureCart(req);
    const products = await Product.find({}).lean();

    res.render("index", {
      hoodiesArray: products,
      cartData: cart,
    });
  } catch (error) {
    next(error);
  }
});

app.get("/id", async (req, res, next) => {
  try {
    const cart = ensureCart(req);
    const { hoodieId } = req.query;

    if (!mongoose.isValidObjectId(hoodieId)) {
      return res.status(400).send("Invalid product ID.");
    }

    const product = await Product.findById(hoodieId).lean();
    if (!product) {
      return res.status(404).send("Product not found.");
    }

    return res.render("info", { hoodieData: product, items: cart });
  } catch (error) {
    return next(error);
  }
});

app.post("/addToCart", (req, res) => {
  const cart = ensureCart(req);
  const {
    orderName,
    orderPrice,
    orderSize,
    orderColor,
    orderQuantity,
    order_id: orderId,
    orderImage,
  } = req.body;

  const switchValue = req.body.switchValue || "false";
  const quantity = Number.parseInt(orderQuantity, 10);
  const price = Number.parseFloat(orderPrice);

  const isValid =
    Number.isInteger(quantity) &&
    quantity > 0 &&
    Number.isFinite(price) &&
    orderSize &&
    orderSize !== "null" &&
    orderColor &&
    orderColor !== "null";

  if (!isValid) {
    return res.send(
      `<script>window.location.href="/id?hoodieId=${encodeURIComponent(orderId || "")}"; window.localStorage.setItem("itemRejectedToast", "true");</script>`,
    );
  }

  const existingItem = cart.find(
    (item) =>
      item.product_name === orderName &&
      item.product_size === orderSize &&
      item.product_color === orderColor &&
      item.requestSwitch === switchValue,
  );

  if (existingItem) {
    existingItem.quantity += quantity;
    return res.send(
      '<script>window.location.href="/"; window.localStorage.setItem("itemIncreasedToast", "true");</script>',
    );
  }

  cart.push({
    product_id: orderId,
    product_name: orderName,
    product_price: price,
    product_imgUrl: orderImage,
    product_size: orderSize,
    product_color: orderColor,
    quantity,
    requestSwitch: switchValue,
  });

  return res.send(
    '<script>window.location.href="/"; window.localStorage.setItem("itemCreatedToast", "true");</script>',
  );
});

app.get("/shoppingcart", (req, res) => {
  res.render("shoppingCart", { items: ensureCart(req) });
});

app.get("/remove_item", (req, res) => {
  const cart = ensureCart(req);
  const productId = req.query.id;
  const itemIndex = cart.findIndex((item) => item.product_id === productId);

  if (itemIndex >= 0) {
    cart.splice(itemIndex, 1);
  }

  res.redirect("/shoppingcart");
});

app.post("/submitOrder", async (req, res, next) => {
  try {
    const cart = ensureCart(req);

    if (cart.length === 0) {
      return res.send(
        '<script>window.location.href="/shoppingcart"; window.localStorage.setItem("showToast_empty", "true");</script>',
      );
    }

    const { name, number, email } = req.body;
    await Order.create({
      user: name,
      number,
      mail: email,
      userorder: cart,
    });

    req.session.cart = [];
    return res.send(
      '<script>window.location.href="/"; window.localStorage.setItem("orderSuccessful", "true");</script>',
    );
  } catch (error) {
    console.error("Failed to submit order:", error);
    return res.send(
      '<script>window.location.href="/shoppingcart"; window.localStorage.setItem("orderFailed", "true");</script>',
    );
  }
});

app.post("/create", requireAdmin, async (req, res, next) => {
  try {
    const {
      hoodieName,
      hoodiePrice,
      blackFront,
      redFront,
      blueFront,
      whiteFront,
      brownFront,
      lightGrayFront,
      darkGrayFront,
      pinkFront,
      beigeFront,
      blackBack,
      redBack,
      blueBack,
      whiteBack,
      brownBack,
      lightGrayBack,
      darkGrayBack,
      pinkBack,
      beigeBack,
      blackSide,
      redSide,
      blueSide,
      whiteSide,
      brownSide,
      lightGraySide,
      darkGraySide,
      pinkSide,
      beigeSide,
      hoodieFrontThumbnail,
      hoodieBackThumbnail,
      hoodieSideThumbnail,
      hoodieAllViewsImage,
      hoodieDescription,
    } = req.body;

    await Product.create({
      hoodieName,
      hoodiePrice: Number(hoodiePrice),
      hoodieColorsFront: [{
        black: blackFront, red: redFront, blue: blueFront, white: whiteFront,
        brown: brownFront, lightGray: lightGrayFront, darkGray: darkGrayFront,
        pink: pinkFront, beige: beigeFront,
      }],
      hoodieColorsBack: [{
        black: blackBack, red: redBack, blue: blueBack, white: whiteBack,
        brown: brownBack, lightGray: lightGrayBack, darkGray: darkGrayBack,
        pink: pinkBack, beige: beigeBack,
      }],
      hoodieColorsSide: [{
        black: blackSide, red: redSide, blue: blueSide, white: whiteSide,
        brown: brownSide, lightGray: lightGraySide, darkGray: darkGraySide,
        pink: pinkSide, beige: beigeSide,
      }],
      hoodieFrontThumbnail,
      hoodieBackThumbnail,
      hoodieSideThumbnail,
      hoodieSizes: ["s", "m", "l", "xl", "xxl"].map((size) => ({
        size,
        price: Number(hoodiePrice),
      })),
      hoodieDescription,
      hoodieAllViewsImage,
    });

    res.redirect("/admin");
  } catch (error) {
    next(error);
  }
});

app.use((_req, res) => {
  res.status(404).send("Page not found.");
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).send("Something went wrong.");
});

async function startServer() {
  const requiredVariables = ["MONGODB_URI", "SESSION_SECRET"];
  const missingVariables = requiredVariables.filter((name) => !process.env[name]);

  if (missingVariables.length > 0) {
    throw new Error(`Missing environment variables: ${missingVariables.join(", ")}`);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the application:", error.message);
  process.exit(1);
});
