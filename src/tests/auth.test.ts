import { describe, it, expect } from 'vitest';
import { LoginSchema, RegisterSchema } from '../schemas/auth.js';

const valid = {
    email: 'test@example.com',
    password: 'Pass123@',
    passwordConfirm: 'Pass123@'
};

describe('RegisterSchema', () => {
    it('Пропускает английские буквы, цифры и символы', () => {
        expect(RegisterSchema.safeParse(valid).success).toBe(true);
    });

    it('Не пропускает русские буквы', () => {
        expect(RegisterSchema.safeParse({
            ...valid,
            password: 'Пароль123',
            passwordConfirm: 'Пароль123'
        }).success).toBe(false);
    });

    it('Не пропускает эмодзи', () => {
        expect(RegisterSchema.safeParse({
            ...valid,
            password: 'Pass123😀',
            passwordConfirm: 'Pass123😀'
        }).success).toBe(false);
    });

    it('Не пропускает пробелы', () => {
        expect(RegisterSchema.safeParse({
            ...valid,
            password: 'Pass 123@',
            passwordConfirm: 'Pass 123@'
        }).success).toBe(false);
    });
});

describe('LoginSchema', () => {
    it('Пропускает корректный пароль', () => {
        expect(LoginSchema.safeParse({
            email: valid.email,
            password: valid.password
        }).success).toBe(true);
    });

    it('Не пропускает русские буквы и эмодзи', () => {
        expect(LoginSchema.safeParse({
            email: valid.email,
            password: 'Пароль😀'
        }).success).toBe(false);
    });
});
