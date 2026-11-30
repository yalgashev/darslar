#include <iostream>

int main() {
    int batch;
    int count = 0;
    int total = 0;
    while (std::cin >> batch && batch != 0) {
        ++count;
        total += batch;
    }
    std::cout << count << ' ' << total << '\n';
    return 0;
}
