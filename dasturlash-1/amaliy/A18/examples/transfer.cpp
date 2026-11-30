#include <array>
#include <iostream>

using Stock = std::array<int, 3>;

void transfer(Stock& stock, int from, int to, int amount) {
    if (from != to) {
        stock[from] -= amount;
        stock[to] += amount;
    }
}

void printStock(const Stock& stock) {
    std::cout << stock[0] << ' ' << stock[1] << ' ' << stock[2] << '\n';
}

int main() {
    Stock stock{};
    int from, to, amount;
    std::cin >> stock[0] >> stock[1] >> stock[2] >> from >> to >> amount;
    const Stock before = stock;
    transfer(stock, from, to, amount);
    printStock(before);
    printStock(stock);
}
