import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router';
import Datenschutz from './datenschutz';
import { useNavigate } from 'react-router';

vi.mock('../app_configuration/app_texts', () => ({
    datenschutz_text: 'Mocked Datenschutz Text'
}));

vi.mock('react-router', async () => ({
    ...(await vi.importActual<typeof import('react-router')>('react-router')),
    useNavigate: vi.fn(),
}));


describe('Datenschutz Card Tests', () => {
    it('renders without crashing', () => {
        render(
        <Router>
            <Datenschutz />
        </Router>
        );
        expect(screen.getByText('Unsere Datenschutzerklärung:')).toBeInTheDocument();
    });

    it('renders with config texts', () => {
        render(
            <Router>
                <Datenschutz />
            </Router>
            );
        const normalText = screen.getByText('Mocked Datenschutz Text');
        expect(normalText).toBeInTheDocument();
        expect(normalText).not.toHaveStyle('font-weight: bold');
    });

    it('navigates back when back arrow is clicked', () => {
        const navigateMock = vi.fn();
        vi.mocked(useNavigate).mockReturnValue(navigateMock);
        
        render(
            <Router>
                <Datenschutz />
            </Router>
        );
        
        fireEvent.click(screen.getByTestId('backButton'));
        expect(navigateMock).toHaveBeenCalledWith(-1);
    });

});
