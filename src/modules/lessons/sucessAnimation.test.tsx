import React from 'react';
import { render, fireEvent, act, screen } from '@testing-library/react';
import CongratulationsOverlay from './sucessAnimation'; 

describe('CongratulationsOverlay when User have an lesson done', () => {
    it('renders without crashing', () => {
      const mockProps = {
        lessonCategory: 'Math',
        closeOverlay: vi.fn(),
      };
  
      render(<CongratulationsOverlay {...mockProps} />);
      expect(screen.getByText(/Gratulation!/i)).toBeInTheDocument();  // Updated this line

    });
  
    it('calls closeOverlay function when close button is clicked', () => {
      const mockCloseOverlay = vi.fn();
      const mockProps = {
        lessonCategory: 'Math',
        closeOverlay: mockCloseOverlay,
      };
  
      render(<CongratulationsOverlay {...mockProps} />);
      fireEvent.click(screen.getByText('x'));
      expect(mockCloseOverlay).toHaveBeenCalledTimes(1);
    });
  
    it('animates XP value correct', async () => {
      const mockProps = {
        lessonCategory: 'Allgemeine Webentwicklung',
        closeOverlay: vi.fn(),
      };
  
      render(<CongratulationsOverlay {...mockProps} />);
      await act(async () => {
        await new Promise(r => setTimeout(r, 2000));
      });
      expect(screen.getByText(/\+ \d+ XP/i)).toBeInTheDocument(); 
    });
  });
