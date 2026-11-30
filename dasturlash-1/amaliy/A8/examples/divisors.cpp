#include <iostream>

int main() {
    int limit;
    std::cin >> limit;
    for (int value = 1; value <= limit; ++value) {
        int count = 0;
        for (int divisor = 1; divisor <= value; ++divisor) {
            if (value % divisor == 0) {
                ++count;
            }
        }
        std::cout << value << ' ' << count << '\n';
    }
    return 0;
}
