import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router';
import Impressum from './impressum';
import { useNavigate } from 'react-router';


vi.mock('../app_configuration/app_texts', () => ({
    impressum_text: 'Mocked Impressum Text'
}));

vi.mock('react-router', async () => ({
    ...(await vi.importActual<typeof import('react-router')>('react-router')),
    useNavigate: vi.fn(),
}));


describe('Impressum Card Tests', () => {
    it('renders without crashing', () => {
        render(
            <Router>
                <Impressum/>
            </Router>
        );
        expect(screen.getByText('Impressum')).toBeInTheDocument();
    });

    it('renders with config texts', () => {
        render(
            <Router>
                <Impressum/>
            </Router>
        );
        const normalText = screen.getByText('Mocked Impressum Text');
        expect(normalText).toBeInTheDocument();
        expect(normalText).not.toHaveStyle('font-weight: bold');
    });

    it('navigates back when back arrow is clicked', () => {
        const navigateMock = vi.fn();
        vi.mocked(useNavigate).mockReturnValue(navigateMock);
        
        render(
            <Router>
                <Impressum/>
            </Router>
        );
        
        fireEvent.click(screen.getByTestId('backButton'));
        expect(navigateMock).toHaveBeenCalledWith(-1);
    });
});