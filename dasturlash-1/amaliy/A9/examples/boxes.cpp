#include <iostream>

int boxes(int items, int capacity) {
    int count = items / capacity;
    if (items % capacity != 0) {
        ++count;
    }
    return count;
}

int main() {
    int first = 0, second = 0, capacity = 0;
    std::cin >> first >> second >> capacity;
    std::cout << boxes(first, capacity) << ' '
              << boxes(second, capacity) << '\n';
}

