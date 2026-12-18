// Factory Method pattern: each subclass knows how to create the order for one kind of booking.
class OrderCreator {
  constructor(request, user) {
    if (new.target === OrderCreator) throw new TypeError('OrderCreator is abstract.');
    this.request = request;
    this.user = user;
  }

  async createOrder() {
    throw new Error(`${this.constructor.name} must implement createOrder().`);
  }
}

module.exports = OrderCreator;
