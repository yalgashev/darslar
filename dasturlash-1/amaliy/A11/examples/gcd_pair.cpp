#include <iostream>

int gcdRecursive(int a, int b) {
    if (b == 0) return a;
    return gcdRecursive(b, a % b);
}

int gcdIterative(int a, int b) {
    while (b != 0) {
        int remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

int main() {
    int a = 0, b = 0;
    std::cin >> a >> b;
    std::cout << gcdRecursive(a, b) << ' ' << gcdIterative(a, b) << '\n';
}

