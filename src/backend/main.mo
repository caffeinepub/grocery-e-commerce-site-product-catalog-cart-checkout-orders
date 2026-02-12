import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import OrderType "mo:core/Order";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Runtime "mo:core/Runtime";

actor {
  type ProductId = Nat;
  type OrderId = Nat;

  public type Product = {
    id : ProductId;
    name : Text;
    description : Text;
    category : Text;
    price : Float;
    unit : Text;
    imageKey : ?Text;
    inStock : Nat;
  };

  public type OrderStatus = {
    #pending;
    #confirmed;
    #shipped;
    #delivered;
    #cancelled;
  };

  public type DeliveryDetails = {
    name : Text;
    phone : Text;
    address : Text;
    note : Text;
  };

  public type OrderLineItem = {
    productId : ProductId;
    productName : Text;
    quantity : Nat;
    unitPrice : Float;
    totalPrice : Float;
  };

  public type Order = {
    id : OrderId;
    buyer : Principal;
    lineItems : [OrderLineItem];
    subtotal : Float;
    deliveryFee : Float;
    totalAmount : Float;
    status : OrderStatus;
    createdAt : Time.Time;
    updatedAt : Time.Time;
    deliveryDetails : DeliveryDetails;
  };

  public type UserProfile = {
    name : Text;
  };

  module Order {
    public func compareByCreatedAt(a : Order, b : Order) : OrderType.Order {
      Int.compare(b.createdAt, a.createdAt);
    };
  };

  // Internal state
  let products = Map.empty<ProductId, Product>();
  let orders = Map.empty<OrderId, Order>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextProductId = 1;
  var nextOrderId = 1;
  let accessControlState = AccessControl.initState();

  // Authorization
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product Management
  public shared ({ caller }) func addProduct(product : Product) : async ProductId {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let productId = nextProductId;
    let newProduct : Product = {
      product with id = productId;
    };
    products.add(productId, newProduct);
    nextProductId += 1;
    productId;
  };

  public shared ({ caller }) func updateProduct(product : Product) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    switch (products.get(product.id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        products.add(product.id, product);
      };
    };
  };

  public query func getProduct(productId : ProductId) : async Product {
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  // Order Management
  public shared ({ caller }) func placeOrder(lineItems : [OrderLineItem], deliveryDetails : DeliveryDetails) : async OrderId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be a registered user to place orders");
    };

    let subtotal = lineItems.foldLeft(0.0, func(acc, item) { acc + item.totalPrice });
    let deliveryFee = 5.0;
    let totalAmount = subtotal + deliveryFee;

    let orderId = nextOrderId;
    let now = Time.now();

    let newOrder : Order = {
      id = orderId;
      buyer = caller;
      lineItems;
      subtotal;
      deliveryFee;
      totalAmount;
      status = #pending;
      createdAt = now;
      updatedAt = now;
      deliveryDetails;
    };

    orders.add(orderId, newOrder);
    nextOrderId += 1;
    orderId;
  };

  public query ({ caller }) func getOrder(orderId : OrderId) : async Order {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        if (caller != order.buyer and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order;
      };
    };
  };

  public query ({ caller }) func getUserOrders(user : Principal) : async [Order] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };

    orders.values().toArray().filter(func(order) { order.buyer == user }).sort(Order.compareByCreatedAt);
  };

  public shared ({ caller }) func updateOrderStatus(orderId : OrderId, status : OrderStatus) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = {
          order with
          status;
          updatedAt = Time.now();
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  // Seed initial products with diverse grocery items
  public shared ({ caller }) func seedInitialProducts() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can seed products");
    };

    let initialProducts : [Product] = [
      // Produce
      { id = 0; name = "Bananas"; description = "Fresh ripe bananas"; category = "Produce"; price = 0.50; unit = "lb"; imageKey = ?"bananas.png"; inStock = 100 },
      { id = 0; name = "Apples"; description = "Red delicious apples"; category = "Produce"; price = 1.20; unit = "lb"; imageKey = ?"apples.png"; inStock = 80 },
      // Dairy
      { id = 0; name = "Milk"; description = "1 gallon whole milk"; category = "Dairy"; price = 2.95; unit = "1 gallon"; imageKey = ?"milk.png"; inStock = 50 },
      { id = 0; name = "Eggs"; description = "Dozen large eggs"; category = "Dairy"; price = 2.50; unit = "dozen"; imageKey = ?"eggs.png"; inStock = 75 },
      // Bakery
      { id = 0; name = "White Bread"; description = "Sliced white bread"; category = "Bakery"; price = 1.99; unit = "loaf"; imageKey = ?"white-bread.png"; inStock = 60 },
      { id = 0; name = "Croissants"; description = "Freshly baked croissants"; category = "Bakery"; price = 4.50; unit = "6-count"; imageKey = ?"croissants.png"; inStock = 30 },
      // Pantry
      { id = 0; name = "Pasta"; description = "Spaghetti noodles"; category = "Pantry"; price = 1.80; unit = "16 oz"; imageKey = ?"pasta.png"; inStock = 40 },
      { id = 0; name = "Canned Beans"; description = "Black beans"; category = "Pantry"; price = 1.05; unit = "15 oz"; imageKey = ?"canned-beans.png"; inStock = 50 },
      // More Produce
      { id = 0; name = "Oranges"; description = "Juicy oranges"; category = "Produce"; price = 1.50; unit = "lb"; imageKey = ?"oranges.png"; inStock = 70 },
      { id = 0; name = "Carrots"; description = "Fresh carrots"; category = "Produce"; price = 0.99; unit = "lb"; imageKey = ?"carrots.png"; inStock = 90 },
      // More Dairy
      { id = 0; name = "Cheddar Cheese"; description = "Block of cheddar cheese"; category = "Dairy"; price = 2.99; unit = "8 oz"; imageKey = ?"cheddar.png"; inStock = 40 },
      { id = 0; name = "Butter"; description = "Salted butter"; category = "Dairy"; price = 3.50; unit = "lb"; imageKey = ?"butter.png"; inStock = 55 },
      // More Bakery
      { id = 0; name = "Bagels"; description = "6-count everything bagels"; category = "Bakery"; price = 3.20; unit = "6"; imageKey = ?"bagels.png"; inStock = 25 },
      { id = 0; name = "Muffins"; description = "Blueberry muffins"; category = "Bakery"; price = 2.50; unit = "4-count"; imageKey = ?"muffins.png"; inStock = 20 },
      // More Pantry
      { id = 0; name = "Cereal"; description = "Breakfast cereal; variety"; category = "Pantry"; price = 3.75; unit = "box"; imageKey = ?"cereal.png"; inStock = 35 },
      { id = 0; name = "Peanut Butter"; description = "Creamy peanut butter"; category = "Pantry"; price = 2.99; unit = "16 oz"; imageKey = ?"peanut-butter.png"; inStock = 45 },
      // Snacks
      { id = 0; name = "Potato Chips"; description = "Classic potato chips"; category = "Snacks"; price = 2.29; unit = "bag"; imageKey = ?"potato-chips.png"; inStock = 30 },
      { id = 0; name = "Granola Bars"; description = "12-count granola bars"; category = "Snacks"; price = 3.99; unit = "12"; imageKey = ?"granola-bars.png"; inStock = 50 },
    ];

    for (product in initialProducts.values()) {
      let productId = nextProductId;
      let newProduct : Product = {
        product with id = productId;
      };
      products.add(productId, newProduct);
      nextProductId += 1;
    };
  };
};
