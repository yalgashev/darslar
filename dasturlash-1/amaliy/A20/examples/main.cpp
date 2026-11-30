#include <iostream>
#include "packing.hpp"

int main() {
    int items, capacity;
    std::cin >> items >> capacity;
    std::cout << boxesNeeded(items, capacity) << '\n';
}
