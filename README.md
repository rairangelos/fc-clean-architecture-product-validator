# Clean Architecture: Validação Desacoplada na Entidade Product

Projeto baseado no template oficial do curso ([devfullcycle/fc-clean-architecture](https://github.com/devfullcycle/fc-clean-architecture)).
As regras de validação da entidade **Product** saíram da entidade e foram para uma classe validadora especializada, seguindo o mesmo padrão já usado em **Customer**.

## O que mudou

Antes, `Product.validate()` tinha os `if` com as regras dentro da própria entidade.
Agora a entidade só chama o validador, que é criado por uma factory e preenche a `notification`:

```
Product.validate()
  -> ProductValidatorFactory.create()     // devolve um ValidatorInterface<Product>
  -> ProductYupValidator.validate(product) // aplica as regras e preenche product.notification
Product: se a notification tiver erros -> lança NotificationError
```

| Arquivo | Descrição |
|---|---|
| `src/domain/product/validator/product.yup.validator.ts` | `ProductYupValidator`, implementa `ValidatorInterface<Product>` com Yup |
| `src/domain/product/factory/product.validator.factory.ts` | `ProductValidatorFactory`, devolve o validador da entidade |
| `src/domain/product/entity/product.ts` | `Product` estende `Entity`, delega a validação e lança `NotificationError` se houver erros |
| `src/domain/product/validator/product.yup.validator.spec.ts` | Testes unitários do validador |

Para trocar a biblioteca de validação, basta criar outro validador e mudar a factory; a entidade não muda.

Regras mantidas: `Id is required`, `Name is required` e `Price must be greater than zero` (preço negativo é rejeitado).

## Regressão

O comportamento externo não mudou: a entidade continua rejeitando dados inválidos com as mesmas mensagens.
O arquivo `src/domain/product/entity/product.spec.ts` é o original do template e **não foi alterado**; todos os testes dele continuam passando, assim como o restante da suíte do template.

## Pré-requisitos

- Node.js 18 ou superior (testado com Node 22)
- npm

> Observação: `sqlite3` foi atualizado de `5.0.2` para `5.1.7` (a versão antiga não instala mais no Node atual) e `@types/node` foi fixado na versão 16 (compatível com o TypeScript 4.5 do template).

## Como rodar os testes

```bash
npm install
npm test
```

`npm test` faz a checagem de tipos (`tsc --noEmit`) e roda todos os testes com Jest.

Apenas os testes de Product (entidade original + validador):

```bash
npx jest src/domain/product
```
