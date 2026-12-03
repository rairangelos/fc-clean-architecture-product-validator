import Entity from "../../@shared/entity/entity.abstract";
import Notification from "../../@shared/notification/notification";
import NotificationError from "../../@shared/notification/notification.error";
import ProductValidatorFactory from "../factory/product.validator.factory";
import ProductInterface from "./product.interface";

export default class Product extends Entity implements ProductInterface {
  private _name: string;
  private _price: number;

  constructor(id: string, name: string, price: number) {
    super();
    this._id = id;
    this._name = name;
    this._price = price;
    this.validateOrThrow();
  }

  get name(): string {
    return this._name;
  }

  get price(): number {
    return this._price;
  }

  changeName(name: string): void {
    this._name = name;
    this.validateOrThrow();
  }

  changePrice(price: number): void {
    this._price = price;
    this.validateOrThrow();
  }

  // Runs every business rule and collects the broken ones in the
  // notification instead of throwing at the first error.
  validate(): boolean {
    this.notification = new Notification();
    ProductValidatorFactory.create().validate(this);
    return !this.notification.hasErrors();
  }

  // The entity is only invalid when the notification has errors;
  // in that case all of them are reported together.
  private validateOrThrow(): void {
    if (!this.validate()) {
      throw new NotificationError(this.notification.getErrors());
    }
  }
}
