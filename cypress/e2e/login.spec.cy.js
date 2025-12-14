describe('Тестирование формы логина', () => {
  const CORRECT_LOGIN = 'german@dolnikov.ru';
  const CORRECT_PASSWORD = 'qa_one_love1';
  const INVALID_PASSWORD = 'wrong_password';
  const INVALID_LOGIN = 'wrong@login.ru';
  const EMAIL_WITHOUT_AT = 'german.dolnikov.ru';
  const MIXED_CASE_LOGIN = 'GerMan@Dolnikov.ru';
  const ANY_EMAIL = 'test@example.com';

  beforeEach(() => {
    cy.visit('https://login.qa.studio');
  });

  // 1. Позитивный кейс авторизации
  it('Позитивный кейс: авторизация с корректными данными', () => {
    cy.get('#mail').type(CORRECT_LOGIN); // поле email (логин) — id="mail"
    cy.get('#pass').type(CORRECT_PASSWORD); // поле пароля — id="pass"
    cy.get('#loginButton').click(); // кнопка «Войти» — id="loginButton"

    cy.contains('Авторизация прошла успешно').should('be.visible');
    cy.get('#exitMessageButton').should('exist'); // кнопка «крестик» — предположительно класс .close
  });

  // 2. Тест логики восстановления пароля
  it('Проверка логики восстановления пароля', () => {
    cy.get('button.forgot.defaultButton').click(); // кнопка «Забыли пароль?» — class="forgot defaultButton"

    cy.get('#mailForgot').type(ANY_EMAIL); // поле email для восстановления

    cy.get('#exitMessageButton').should('exist'); // кнопка «крестик»
  });

  // 3. Негативный кейс: неправильный пароль
  it('Негативный кейс: авторизация с неправильным паролем', () => {
    cy.get('#mail').type(CORRECT_LOGIN);
    cy.get('#pass').type(INVALID_PASSWORD);
    cy.get('#loginButton').click();

    cy.contains('Такого логина или пароля нет').should('be.visible');
    cy.get('#exitMessageButton').should('exist');
  });

  // 4. Негативный кейс: неправильный логин
  it('Негативный кейс: авторизация с неправильным логином', () => {
    cy.get('#mail').type(INVALID_LOGIN);
    cy.get('#pass').type(CORRECT_PASSWORD);
    cy.get('#loginButton').click();

    cy.contains('Такого логина или пароля нет').should('be.visible');
    cy.get('#exitMessageButton').should('exist');
  });

  // 5. Негативный кейс: валидация логина без @
  it('Негативный кейс: валидация логина без символа @', () => {
    cy.get('#mail').type(EMAIL_WITHOUT_AT);
    cy.get('#pass').type(CORRECT_PASSWORD);
    cy.get('#loginButton').click();

    cy.contains('Нужно исправить проблему валидации').should('be.visible');
  });

  // 6. Проверка приведения логина к строчным буквам
  it('Проверка приведения логина к строчным буквам', () => {
    cy.get('#mail').type(MIXED_CASE_LOGIN);
    cy.get('#pass').type(CORRECT_PASSWORD);

    // Перехватываем запрос на сервер, чтобы проверить, что логин отправлен в строчном виде
    cy.intercept('POST', '/login', (req) => {
      expect(req.body.mail).to.equal(MIXED_CASE_LOGIN.toLowerCase()); // проверяем, что mail в нижнем регистре
    }).as('loginRequest');

    cy.get('#loginButton').click();

    cy.contains('Такого логина или пароля нет').should('be.visible');
    cy.get('#exitMessageButton').should('exist');
  });
});
