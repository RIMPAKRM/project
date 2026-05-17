import * as authService from '../services/authService.js';
import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import { register, login, refreshToken as refreshTokenController, logoutAll, getSessions, logoutSession } from '../controllers/authController.js';

jest.mock('../services/authService.js', () => ({
  registerUser: jest.fn(),
  loginUser: jest.fn(),
  refreshToken: jest.fn(),
}))

jest.mock('../models/User.js', () => ({
  User: {
    findById: jest.fn(),
  },
}))

jest.mock('../models/Session.js', () => ({
  Session: {
    deleteMany: jest.fn(),
    find: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}))

const createRes = () => ({
  cookie: jest.fn(),
  status: jest.fn().mockReturnThis(),
  json: jest.fn(),
})

const createReq = (body, cookies = {}) => ({
  body,
  cookies,
  ip: '127.0.0.1',
  get: jest.fn().mockReturnValue('Mozilla/5.0'),
})

const createAuthReq = (overrides = {}) => ({
  user: { _id: 'user-1' },
  params: {},
  ...overrides,
})

beforeEach(() => {
  jest.clearAllMocks();
})

describe('authController', () => {
  describe('register', () => {
    it('тест регистрации нового пользователя', async () => {
      const req = createReq({
        email: 'max@ya.ru',
        password: 'password',
        name: 'Max maxoV',
      })
      const res = createRes();
      authService.registerUser.mockResolvedValue({
        user: { _id: 'user-1', email: 'max@ya.ru' },
        tokens: {
          refreshToken: 'refresh-token',
          accessToken: 'access-token',
        },
      })

      await register(req, res);
      expect(authService.registerUser).toHaveBeenCalledWith(
        {
          email: 'max@ya.ru',
          password: 'password',
          name: 'Max maxoV',
        },
        {
          userAgent: 'Mozilla/5.0',
          ip: '127.0.0.1',
        },
      )
      expect(res.cookie).toHaveBeenCalledWith('refreshToken', 'refresh-token', {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 дней
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      })
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        user: { _id: 'user-1', email: 'max@ya.ru' },
        accessToken: 'access-token',
      })
    })

    it('возвращает 409 если email уже существует', async () => {
      const req = createReq({
        email: 'max@ya.ru',
        password: 'password',
        name: 'Max maxoV',
      })
      const res = createRes();
      authService.registerUser.mockRejectedValue(new Error('Пользователь с таким email уже существует'));

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Пользователь с таким email уже существует',
        message: 'Пользователь с таким email уже существует',
      })
    })

    it('возвращает 400 при ошибке валидации', async () => {
      const req = createReq({
        email: 'max@ya.ru',
        password: 'password',
        name: 'Max maxoV',
      });
      const res = createRes();
      authService.registerUser.mockRejectedValue({
        errors: [{ message: 'bad request' }],
        message: 'Validation failed',
      });

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: [{ message: 'bad request' }],
        message: 'Validation failed',
      })
    })

    it('возвращает 400 при неизвестной ошибке', async () => {
      const req = createReq({
        email: 'max@ya.ru',
        password: 'password',
        name: 'Max maxoV',
      });
      const res = createRes();
      authService.registerUser.mockRejectedValue(new Error('Unexpected error'));

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Unexpected error',
        message: 'Unexpected error',
      })
    })
  })
  describe('login', () => {
    it('тест логина пользователя', async () => {
      const req = createReq({
        email: 'max@ya.ru',
        password: 'password',
      })
      const res = createRes();
      authService.loginUser.mockResolvedValue({
        user: { _id: 'user-1', email: 'max@ya.ru' },
        tokens: {
          refreshToken: 'refresh-token',
          accessToken: 'access-token',
        },
      })

      await login(req, res);
      expect(authService.loginUser).toHaveBeenCalledWith(
        {
          email: 'max@ya.ru',
          password: 'password',
        },
        {
          userAgent: 'Mozilla/5.0',
          ip: '127.0.0.1',
        },
      )
      expect(res.cookie).toHaveBeenCalledWith('refreshToken', 'refresh-token', {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 дней
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      })
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        user: { _id: 'user-1', email: 'max@ya.ru' },
        accessToken: 'access-token',
      })
    })

    it('возвращает 400 при ошибке валидации', async () => {
      const req = createReq({
        email: 'max@ya.ru',
        password: 'password',
      })
      const res = createRes();
      authService.loginUser.mockRejectedValue({
        errors: [{ message: 'bad request' }],
        message: 'Validation failed',
      })

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: [{ message: 'bad request' }],
        message: 'Validation failed',
      })
    })

    it('ошибка 401 при неизвестной ошибке', async () => {
      const req = createReq({
        email: 'max@ya.ru',
        password: 'password',
      });
      const res = createRes();
      authService.loginUser.mockRejectedValue(new Error('Unauthorized'));

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Unauthorized',
        message: 'Unauthorized',
      })
    })
  })
})

describe('refreshToken', () => {
  it('тест обновления токена', async () => {
    const oldToken = '69f9b7bfdd637cb389a78a08';
    const req = createReq({}, { refreshToken: oldToken });
    const res = createRes();
    authService.refreshToken.mockResolvedValue({
      user: { _id: 'user-1', email: 'max@ya.ru' },
      tokens: {
        refreshToken: 'new-refresh-token',
        accessToken: 'new-access-token',
      },
    })

    await refreshTokenController(req, res);
    expect(authService.refreshToken).toHaveBeenCalledWith(oldToken, {
      userAgent: 'Mozilla/5.0',
      ip: '127.0.0.1',
    })
    expect(res.cookie).toHaveBeenCalledWith('refreshToken', 'new-refresh-token', {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 дней
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    })
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      user: { _id: 'user-1', email: 'max@ya.ru' },
      accessToken: 'new-access-token',
    })
  })

  it('ошибка 400 при ошибке валидации', async () => {
    const req = createReq({}, { refreshToken: 'bad-token' });
    const res = createRes();
    authService.refreshToken.mockRejectedValue({
      errors: [{ message: 'bad request' }],
      message: 'Validation failed',
    });

    await refreshTokenController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: [{ message: 'bad request' }],
      message: 'Validation failed',
    })
  })

  it('ошибка 401 при неизвестной ошибке', async () => {
    const req = createReq({}, { refreshToken: 'bad-token' });
    const res = createRes();
    authService.refreshToken.mockRejectedValue(new Error('Unauthorized'));

    await refreshTokenController(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unauthorized',
      message: 'Unauthorized',
    })
  })
})

describe('logoutAll', () => {
  it('удаляет все сессии пользователя и очищает refreshToken', async () => {
    const req = createAuthReq();
    const res = createRes();
    const user = {
      refreshToken: 'old-refresh-token',
      save: jest.fn(),
    };

    Session.deleteMany.mockResolvedValue({ acknowledged: true });
    User.findById.mockResolvedValue(user);

    await logoutAll(req, res);

    expect(Session.deleteMany).toHaveBeenCalledWith({ userId: 'user-1' });
    expect(User.findById).toHaveBeenCalledWith('user-1');
    expect(user.refreshToken).toBeNull();
    expect(user.save).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Все сессии удалены' });
  })

  it('возвращает 400 при ошибке', async () => {
    const req = createAuthReq();
    const res = createRes();

    Session.deleteMany.mockRejectedValue(new Error('DB error'));

    await logoutAll(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'DB error',
      message: 'DB error',
    });
  });
})

describe('getSessions', () => {
  it('возвращает список сессий пользователя', async () => {
    const req = createAuthReq();
    const res = createRes();
    const sessions = [
      { _id: 'session-1', userId: 'user-1' },
      { _id: 'session-2', userId: 'user-1' },
    ];

    Session.find.mockResolvedValue(sessions);

    await getSessions(req, res);

    expect(Session.find).toHaveBeenCalledWith({ userId: 'user-1' });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ sessions });
  })

  it('возвращает 400 при ошибке', async () => {
    const req = createAuthReq();
    const res = createRes();

    Session.find.mockRejectedValue(new Error('DB error'));

    await getSessions(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'DB error',
      message: 'DB error',
    });
  });
});

describe('logoutSession', () => {
  it('удаляет одну сессию по id', async () => {
    const req = createAuthReq({ params: { id: 'session-1' } });
    const res = createRes();

    Session.findByIdAndDelete.mockResolvedValue({ acknowledged: true });

    await logoutSession(req, res);

    expect(Session.findByIdAndDelete).toHaveBeenCalledWith('session-1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Сессия удалена' });
  });

  it('возвращает 400 при ошибке', async () => {
    const req = createAuthReq({ params: { id: 'session-1' } });
    const res = createRes();

    Session.findByIdAndDelete.mockRejectedValue(new Error('DB error'));

    await logoutSession(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'DB error',
      message: 'DB error',
    });
  });
});

