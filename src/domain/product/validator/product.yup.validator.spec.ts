import Notification from "../../@shared/notification/notification";
import Product from "../entity/product";
import ProductValidatorFactory from "../factory/product.validator.factory";
import ProductYupValidator from "./product.yup.validator";

// Builds a valid product and then breaks its fields directly,
// so the validator can be exercised on its own.
const productWith = (id: string, name: string, price: number): Product => {
  const product = new Product("1", "Product", 10);
  (product as any)._id = id;
  (product as any)._name = name;
  (product as any)._price = price;
  product.notification = new Notification();
  return product;
};

describe("ProductYupValidator unit tests", () => {
  it("should not add errors when product is valid", () => {
    const product = productWith("1", "Product", 10);
    new ProductYupValidator().validate(product);
    expect(product.notification.hasErrors()).toBe(false);
  });

  it("should add an error when id is empty", () => {
    const product = productWith("", "Product", 10);
    new ProductYupValidator().validate(product);
    expect(product.notification.getErrors()).toEqual([
      { context: "product", message: "Id is required" },
    ]);
  });

  it("should add an error when name is empty", () => {
    const product = productWith("1", "", 10);
    new ProductYupValidator().validate(product);
    expect(product.notification.getErrors()).toEqual([
      { context: "product", message: "Name is required" },
    ]);
  });

  it("should add an error when price is negative", () => {
    const product = productWith("1", "Product", -1);
    new ProductYupValidator().validate(product);
    expect(product.notification.getErrors()).toEqual([
      { context: "product", message: "Price must be greater than zero" },
    ]);
  });

  it("should add all errors at once", () => {
    const product = productWith("", "", -1);
    new ProductYupValidator().validate(product);
    expect(product.notification.messages("product")).toBe(
      "product: Id is required,product: Name is required,product: Price must be greater than zero,"
    );
  });

  it("should be the validator returned by the factory", () => {
    expect(ProductValidatorFactory.create()).toBeInstanceOf(ProductYupValidator);
  });

  it("should be used by the entity to reject invalid data", () => {
    const spy = jest.spyOn(ProductYupValidator.prototype, "validate");
    expect(() => new Product("1", "", -1)).toThrowError(
      "product: Name is required,product: Price must be greater than zero"
    );
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
