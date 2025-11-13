import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { WelcomePage } from '@/pages/WelcomePage';

describe('WelcomePage', () => {
  it('renders welcome message', () => {
    render(
      <BrowserRouter>
        <WelcomePage />
      </BrowserRouter>
    );

    expect(screen.getByText('欢迎使用智能排班系统')).toBeInTheDocument();
  });
});

