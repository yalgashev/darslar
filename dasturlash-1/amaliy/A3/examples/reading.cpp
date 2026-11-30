#include <iostream>

int main() {
    char channel = 'A';
    double reading = 0.0;

    std::cin >> channel >> reading;
    std::cout << channel << ' ' << reading << '\n';
    std::cin >> reading;
    std::cout << channel << ' ' << reading << '\n';
    return 0;
}

