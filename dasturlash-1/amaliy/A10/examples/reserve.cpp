#include <algorithm>
#include <iostream>

int reserve(int request, int& freeSeats) {
    int granted = std::min(request, freeSeats);
    freeSeats -= granted;
    return granted;
}

int main() {
    int seats = 0, first = 0, second = 0;
    std::cin >> seats >> first >> second;
    int a = reserve(first, seats);
    int b = reserve(second, seats);
    std::cout << a << ' ' << b << ' ' << seats << '\n';
}

