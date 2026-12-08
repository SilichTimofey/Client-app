// Модель заказа (как TodoData в vscode-react-sample)
class OrderData {
  constructor(fromCity, toCity, recipient, weight, status = 'На складе', cost = 0) {
    this.id = Date.now();
    this.trackNumber = `TRK-${String(this.id).slice(-4)}`;
    this.fromCity = fromCity;
    this.toCity = toCity;
    this.recipient = recipient;
    this.weight = Number(weight);
    this.cost = Number(cost) || Math.round(Number(weight) * 400);
    this.status = status;
    this.createdAt = new Date().toISOString().slice(0, 10);
  }
}

export default OrderData;
