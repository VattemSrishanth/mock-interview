import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import Footer from './Footer';

describe('Footer Component', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders IntervAI brand label and current year notice', () => {
    render(<Footer />);
    expect(screen.getByText('IntervAI')).toBeDefined();
    expect(screen.getByText('Technical interview practice workspace')).toBeDefined();
    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeDefined();
  });
});
